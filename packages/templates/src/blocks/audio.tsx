"use client"

import {
  Button,
  cn,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Text,
} from "@kaiwen-ui/web"
import {
  AudioRecorder,
  AudioTimeline,
  MicSelector,
  PlaybackControls,
  SpeakerSelector,
  SpeechStatus,
  TranscriptionView,
  useSpeechToText,
  VoicePicker,
  VolumeControl,
  Waveform,
} from "@kaiwen-ui/web/audio"
import {
  formatDuration,
  useLocale,
  type SpeechToTextAdapter,
  type TextToSpeechAdapter,
  type TranscriptSegment,
  type VoiceOption,
} from "@kaiwen-ui/core"
import { AudioLinesIcon, MicIcon, SquareIcon } from "lucide-react"
import * as React from "react"
import { useText, type L } from "../text.ts"
import { SettingsGroup, SettingsRow } from "./settings.tsx"

/**
 * Playback clock without an audio element, for previews and for engines that keep their own time.
 * Position updates arrive through requestAnimationFrame only while playing.
 */
export function usePlayback(duration: number) {
  const [time, setTime] = React.useState(0)
  const [playing, setPlaying] = React.useState(false)
  const [speed, setSpeed] = React.useState(1)
  React.useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const delta = ((now - last) / 1000) * speed
      last = now
      setTime((t) => Math.min(duration, t + delta))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, duration])
  const ended = time >= duration
  if (ended && playing) setPlaying(false)
  return {
    time,
    playing,
    speed,
    setSpeed,
    seek: (t: number) => setTime(Math.max(0, Math.min(duration, t))),
    setPlaying: (on: boolean) => {
      if (on && ended) setTime(0)
      setPlaying(on)
    },
  }
}
export interface Track {
  id: string
  title: string
  detail?: string
  duration: number
  levels: number[]
}
export function AudioPlaybackPanel({
  track,
  onPrevious,
  onNext,
  className,
}: {
  track: Track
  onPrevious?: () => void
  onNext?: () => void
  className?: string
}) {
  const x = useText()
  const p = usePlayback(track.duration)
  const [volume, setVolume] = React.useState(0.8)
  const [muted, setMuted] = React.useState(false)
  return (
    <section aria-label={track.title} className={cn("rounded-lg border p-4", className)}>
      <div className="mb-3">
        <p className="truncate text-sm font-medium">{track.title}</p>
        {track.detail && <p className="text-muted-foreground truncate text-xs">{track.detail}</p>}
      </div>
      <WaveformPanel levels={track.levels} progress={p.time / track.duration} height={56} />
      <AudioTimeline duration={track.duration} value={p.time} onValueChange={p.seek} className="mt-3" />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PlaybackControls
          playing={p.playing}
          onPlayingChange={p.setPlaying}
          onPrevious={onPrevious}
          onNext={onNext}
        />
        <Button
          variant="ghost"
          size="sm"
          className="tabular-nums"
          aria-label={x([`Playback speed ${p.speed}×`, `Oynatma hızı ${p.speed}×`])}
          onClick={() => p.setSpeed(p.speed >= 2 ? 0.75 : p.speed + 0.25)}
        >
          {p.speed}×
        </Button>
        <VolumeControl
          className="ms-auto"
          value={volume}
          onValueChange={setVolume}
          muted={muted}
          onMutedChange={setMuted}
        />
      </div>
    </section>
  )
}
/** Static levels with the played part highlighted. */
export function WaveformPanel({
  levels,
  progress = 0,
  height = 64,
  className,
}: {
  levels: number[]
  progress?: number
  height?: number
  className?: string
}) {
  const clip = `${Math.max(0, Math.min(1, progress)) * 100}%`
  return (
    <div className={cn("relative", className)}>
      <Waveform data={levels} height={height} barColor="var(--audio-wave)" className="opacity-50" />
      <div
        className="absolute inset-0 rtl:-scale-x-100"
        style={{ clipPath: `inset(0 calc(100% - ${clip}) 0 0)` }}
        aria-hidden
      >
        <Waveform
          data={levels}
          height={height}
          barColor="var(--audio-wave-active)"
          className="rtl:-scale-x-100"
        />
      </div>
    </div>
  )
}
export function RecordingPanel({
  onComplete,
  deviceId,
  className,
}: React.ComponentProps<typeof AudioRecorder>) {
  const x = useText()
  return (
    <section className={className}>
      <Text variant="subheading" as="h2">
        {x(["New recording", "Yeni kayıt"])}
      </Text>
      <p className="text-muted-foreground mb-2 text-xs">
        {x([
          "The microphone opens only after you press record.",
          "Mikrofon yalnızca kayda bastığınızda açılır.",
        ])}
      </p>
      <AudioRecorder deviceId={deviceId} onComplete={onComplete} />
    </section>
  )
}
/** Pick a voice, type a line, hear it through any TextToSpeechAdapter. */
export function VoiceSelectionPanel({
  voices,
  value,
  onValueChange,
  adapter,
  sample,
}: {
  voices: VoiceOption[]
  value?: string
  onValueChange: (id: string) => void
  adapter: TextToSpeechAdapter
  sample: L
}) {
  const x = useText()
  const [state, setState] = React.useState<React.ComponentProps<typeof SpeechStatus>["state"]>("idle")
  const abort = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => abort.current?.abort(), [])
  const speak = async () => {
    abort.current?.abort()
    const c = (abort.current = new AbortController())
    try {
      await adapter.speak(x(sample), {
        voiceId: value,
        signal: c.signal,
        onStateChange: (s) => abort.current === c && setState(s),
      })
    } catch {
      if (!c.signal.aborted) setState("error")
    }
  }
  const active = state === "speaking" || state === "connecting"
  return (
    <div className="flex flex-wrap items-center gap-2">
      <VoicePicker voices={voices} value={value} onValueChange={onValueChange} />
      <Button
        variant="outline"
        disabled={!value}
        onClick={() => (active ? abort.current?.abort() : void speak())}
      >
        {active ? <SquareIcon /> : <AudioLinesIcon />}
        {x(active ? ["Stop", "Durdur"] : ["Preview", "Dinle"])}
      </Button>
      <SpeechStatus state={state} />
    </div>
  )
}
export function DeviceSelectionPanel({
  input,
  output,
  onInputChange,
  onOutputChange,
}: {
  input?: string
  output?: string
  onInputChange: (id: string) => void
  onOutputChange: (id: string) => void
}) {
  const x = useText()
  return (
    <SettingsGroup>
      <SettingsRow label={x(["Microphone", "Mikrofon"])}>
        <MicSelector value={input} onValueChange={onInputChange} />
      </SettingsRow>
      <SettingsRow label={x(["Speaker", "Hoparlör"])}>
        <SpeakerSelector value={output} onValueChange={onOutputChange} />
      </SettingsRow>
    </SettingsGroup>
  )
}
export const AudioSettings = DeviceSelectionPanel
/** Live transcription: partial text stays visually distinct until the engine confirms it. */
export function TranscriptionPanel({
  adapter,
  segments: initial = [],
  currentTime,
  onSeek,
  className,
}: {
  adapter: SpeechToTextAdapter
  segments?: TranscriptSegment[]
  currentTime?: number
  onSeek?: (t: number) => void
  className?: string
}) {
  const x = useText()
  const [segments, setSegments] = React.useState(initial)
  const speech = useSpeechToText(adapter, {
    onFinal: (text) =>
      setSegments((list) => {
        const start = list.at(-1)?.end ?? 0
        return [...list, { id: `l${list.length}`, text, start, end: start + Math.max(1, text.length / 14) }]
      }),
  })
  return (
    <section className={cn("flex min-h-0 flex-col gap-3", className)}>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={speech.active ? "outline" : "default"}
          onClick={() => (speech.active ? void speech.stop() : void speech.start())}
        >
          {speech.active ? <SquareIcon /> : <MicIcon />}
          {x(speech.active ? ["Stop", "Durdur"] : ["Transcribe", "Yazıya dök"])}
        </Button>
        <SpeechStatus state={speech.state} />
      </div>
      <TranscriptionView
        className="min-h-0 flex-1"
        segments={segments}
        partial={speech.partial}
        currentTime={currentTime}
        onSeek={onSeek}
      />
    </section>
  )
}
export interface AudioFile {
  id: string
  name: string
  duration: number
  bytes: number
  at: number
  detail?: string
}
export function AudioFileList({
  files,
  value,
  onSelect,
  actions,
}: {
  files: AudioFile[]
  value?: string
  onSelect: (id: string) => void
  actions?: (file: AudioFile) => React.ReactNode
}) {
  const { fileSize } = useLocale()
  return (
    <ul className="grid gap-0.5">
      {files.map((f) => (
        <li key={f.id}>
          <Item size="xs" className={cn("relative", f.id === value && "bg-surface-selected")}>
            <ItemMedia variant="icon">
              <AudioLinesIcon />
            </ItemMedia>
            <ItemContent className="min-w-0">
              <ItemTitle className="max-w-full">
                <button
                  type="button"
                  aria-current={f.id === value || undefined}
                  onClick={() => onSelect(f.id)}
                  className="focus-visible:after:ring-ring truncate outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2"
                >
                  {f.name}
                </button>
              </ItemTitle>
              <ItemDescription className="tabular-nums">
                {formatDuration(f.duration)} · {fileSize(f.bytes)}
                {f.detail && ` · ${f.detail}`}
              </ItemDescription>
            </ItemContent>
            {actions && <ItemActions className="relative">{actions(f)}</ItemActions>}
          </Item>
        </li>
      ))}
    </ul>
  )
}
