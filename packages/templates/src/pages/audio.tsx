"use client"

import { Button, cn, IconButton, Slider, Text, Textarea, ToggleGroup, ToggleGroupItem } from "@kaiwen-ui/web"
import {
  AudioTimeline,
  LiveCaptions,
  PlaybackControls,
  SpeechStatus,
  TranscriptionView,
  useSpeechToText,
} from "@kaiwen-ui/web/audio"
import { formatDuration, useLocale, type TranscriptSegment } from "@kaiwen-ui/core"
import { SidebarSection, StatusBarItem } from "@kaiwen-ui/desktop"
import {
  DownloadIcon,
  MicIcon,
  PhoneOffIcon,
  PlayIcon,
  Redo2Icon,
  ScissorsIcon,
  SquareIcon,
  Undo2Icon,
} from "lucide-react"
import * as React from "react"
import { createDemoSpeechToText, demoTextToSpeech } from "../adapters.ts"
import {
  AudioFileList,
  AudioPlaybackPanel,
  AudioSettings,
  RecordingPanel,
  TranscriptionPanel,
  usePlayback,
  VoiceSelectionPanel,
  WaveformPanel,
  type AudioFile,
} from "../blocks/audio.tsx"
import { EmptyStatePanel } from "../blocks/data.tsx"
import { SearchForm } from "../blocks/forms.tsx"
import { DashboardLayout, FullscreenWorkspace, InspectorWorkspace, MasterDetailLayout } from "../layouts.tsx"
import { levels, minutesAgo, transcript, voices } from "../data.ts"
import { useText, type TextFn } from "../text.ts"

const files: AudioFile[] = [
  { id: "f1", name: "Interview 04.wav", duration: 1840, bytes: 176_000_000, at: minutesAgo(190) },
  { id: "f2", name: "Memo 113.m4a", duration: 42, bytes: 690_000, at: minutesAgo(600) },
  { id: "f3", name: "Podcast draft.flac", duration: 3120, bytes: 312_000_000, at: minutesAgo(3000) },
]
const track = (f: AudioFile, i: number) => ({
  id: f.id,
  title: f.name,
  detail: "48 kHz · mono",
  duration: f.duration,
  levels: levels(180, i * 31 + 7),
})
const segments = (x: TextFn): TranscriptSegment[] =>
  transcript.map((t) => ({ ...t.segment, text: x([t.segment.text, t.tr]) }))
const phrases = (x: TextFn) => transcript.slice(0, 3).map((t) => x([t.segment.text, t.tr]))
const save = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
  Object.assign(document.createElement("a"), { href: url, download: name }).click()
  URL.revokeObjectURL(url)
}
const stamp = (s: number) => new Date(s * 1000).toISOString().slice(11, 23).replace(".", ",")
export const toSrt = (list: TranscriptSegment[]) =>
  list.map((s, i) => `${i + 1}\n${stamp(s.start)} --> ${stamp(s.end)}\n${s.text}\n`).join("\n")

export function AudioStudioPage() {
  const x = useText()
  const [tracks, setTracks] = React.useState(() =>
    [
      ["Deniz", 3],
      ["Maya", 40],
      ["Music", 90],
    ].map(([name, seed]) => ({
      name: String(name),
      levels: levels(200, Number(seed)),
      gain: 80,
      muted: false,
      solo: false,
    })),
  )
  const p = usePlayback(96)
  const solo = tracks.some((t) => t.solo)
  const patch = (i: number, v: object) => setTracks(tracks.map((t, j) => (j === i ? { ...t, ...v } : t)))
  return (
    <FullscreenWorkspace
      toolbar={
        <>
          <PlaybackControls playing={p.playing} onPlayingChange={p.setPlaying} />
          <span className="text-sm tabular-nums">{formatDuration(p.time)}</span>
          <Text as="h1" variant="subheading" className="ms-auto">
            {x(["Audio studio", "Ses stüdyosu"])}
          </Text>
        </>
      }
    >
      <div className="p-4">
        <AudioTimeline duration={96} value={p.time} onValueChange={p.seek} />
        <ul className="divide-separator mt-4 divide-y border-y">
          {tracks.map((t, i) => (
            <li key={t.name} className="grid items-center gap-3 py-3 md:grid-cols-[13rem_1fr]">
              <div className="flex items-center gap-2">
                <span className="w-14 truncate text-sm">{t.name}</span>
                <ToggleGroup
                  type="multiple"
                  size="sm"
                  aria-label={t.name}
                  value={[t.muted && "m", t.solo && "s"].filter(Boolean) as string[]}
                  onValueChange={(v) => patch(i, { muted: v.includes("m"), solo: v.includes("s") })}
                >
                  <ToggleGroupItem value="m" aria-label={x(["Mute", "Sustur"])}>
                    M
                  </ToggleGroupItem>
                  <ToggleGroupItem value="s" aria-label={x(["Solo", "Tek dinle"])}>
                    S
                  </ToggleGroupItem>
                </ToggleGroup>
                <Slider
                  aria-label={x([`${t.name} volume`, `${t.name} ses düzeyi`])}
                  className="flex-1"
                  value={[t.gain]}
                  max={100}
                  onValueChange={([gain]) => patch(i, { gain })}
                />
              </div>
              <WaveformPanel
                levels={t.levels.map((l) => (l * t.gain) / 100)}
                progress={p.time / 96}
                height={48}
                className={cn((t.muted || (solo && !t.solo)) && "opacity-30")}
              />
            </li>
          ))}
        </ul>
      </div>
    </FullscreenWorkspace>
  )
}
export function AudioPlayerPage() {
  const x = useText()
  const [i, setI] = React.useState(0)
  return (
    <DashboardLayout title={x(["Player", "Oynatıcı"])}>
      <AudioPlaybackPanel
        key={i}
        track={track(files[i], i)}
        onPrevious={i ? () => setI(i - 1) : undefined}
        onNext={i < files.length - 1 ? () => setI(i + 1) : undefined}
      />
      <AudioFileList
        files={files}
        value={files[i].id}
        onSelect={(id) => setI(files.findIndex((f) => f.id === id))}
      />
    </DashboardLayout>
  )
}
export function VoiceRecorderPage() {
  const x = useText()
  const [done, setDone] = React.useState(0)
  return (
    <DashboardLayout className="mx-auto max-w-xl" title={x(["Recorder", "Kaydedici"])}>
      <RecordingPanel onComplete={() => setDone((n) => n + 1)} />
      <p role="status" className="text-success text-xs">
        {done > 0 && x([`${done} recordings saved in this session`, `Bu oturumda ${done} kayıt alındı`])}
      </p>
      <section>
        <Text variant="subheading" as="h2" className="mb-1">
          {x(["Earlier recordings", "Önceki kayıtlar"])}
        </Text>
        <AudioFileList files={files.slice(0, 2)} onSelect={() => {}} />
      </section>
    </DashboardLayout>
  )
}
/** Non-destructive cuts: removed ranges are kept in a list, so every edit can be undone. */
export function AudioEditorPage() {
  const x = useText()
  const D = 120
  const data = React.useMemo(() => levels(240, 12), [])
  const [range, setRange] = React.useState([20, 40])
  const [cuts, setCuts] = React.useState<number[][]>([])
  const [redo, setRedo] = React.useState<number[][]>([])
  const p = usePlayback(D)
  const removed = cuts.reduce((s, [a, b]) => s + b - a, 0)
  const overlaps = cuts.some(([a, b]) => range[0] < b && range[1] > a)
  return (
    <FullscreenWorkspace
      toolbar={
        <>
          <PlaybackControls playing={p.playing} onPlayingChange={p.setPlaying} />
          <IconButton
            label={x(["Undo", "Geri al"])}
            disabled={!cuts.length}
            onClick={() => {
              setRedo([...redo, cuts.at(-1)!])
              setCuts(cuts.slice(0, -1))
            }}
          >
            <Undo2Icon />
          </IconButton>
          <IconButton
            label={x(["Redo", "Yinele"])}
            disabled={!redo.length}
            onClick={() => {
              setCuts([...cuts, redo.at(-1)!])
              setRedo(redo.slice(0, -1))
            }}
          >
            <Redo2Icon />
          </IconButton>
          <Button
            size="sm"
            variant="outline"
            disabled={range[0] === range[1] || overlaps}
            onClick={() => {
              setCuts([...cuts, range])
              setRedo([])
            }}
          >
            <ScissorsIcon />
            {x(["Cut selection", "Seçimi kes"])}
          </Button>
          <span className="text-muted-foreground ms-auto text-xs tabular-nums">
            {x(["Length", "Uzunluk"])}: {formatDuration(D - removed)}
          </span>
        </>
      }
    >
      <div className="p-6">
        <h1 className="sr-only">{x(["Audio editor", "Ses düzenleyici"])}</h1>
        <div className="relative" dir="ltr">
          <WaveformPanel levels={data} progress={p.time / D} height={140} />
          <span
            className="bg-brand/15 border-brand absolute inset-y-0 border-x"
            style={{ left: `${(range[0] / D) * 100}%`, width: `${((range[1] - range[0]) / D) * 100}%` }}
          />
          {cuts.map(([a, b]) => (
            <span
              key={`${a}-${b}`}
              className="bg-background/85 absolute inset-y-0 border-x border-dashed"
              style={{ left: `${(a / D) * 100}%`, width: `${((b - a) / D) * 100}%` }}
            />
          ))}
        </div>
        <Slider
          dir="ltr"
          className="mt-4"
          aria-label={x(["Selection", "Seçim"])}
          value={range}
          max={D}
          step={0.5}
          minStepsBetweenThumbs={1}
          onValueChange={setRange}
        />
        <p className="text-muted-foreground mt-3 text-sm tabular-nums">
          {x(["Selection", "Seçim"])}: {formatDuration(range[0])} – {formatDuration(range[1])}
        </p>
      </div>
    </FullscreenWorkspace>
  )
}
export function TranscriptionStudioPage() {
  const x = useText()
  const [list, setList] = React.useState(() => segments(x))
  const [active, setActive] = React.useState("s1")
  const p = usePlayback(19.5)
  const current = list.find((s) => s.id === active)!
  return (
    <InspectorWorkspace
      title={x(["Transcription studio", "Yazıya dökme stüdyosu"])}
      secondary={
        <div className="grid gap-3 p-3">
          <label className="grid gap-1.5 text-sm">
            {x(["Correct the text", "Metni düzelt"])}
            <Textarea
              rows={5}
              value={current.text}
              onChange={(e) =>
                setList(list.map((s) => (s.id === active ? { ...s, text: e.target.value } : s)))
              }
            />
          </label>
          <p className="text-muted-foreground text-xs">
            {current.speaker} · {formatDuration(current.start)}
          </p>
          <Button variant="outline" size="sm" onClick={() => save("transcript.srt", toSrt(list))}>
            <DownloadIcon />
            SRT
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => save("transcript.txt", list.map((s) => `${s.speaker}: ${s.text}`).join("\n"))}
          >
            <DownloadIcon />
            TXT
          </Button>
        </div>
      }
      statusBar={<StatusBarItem>{x([`${list.length} segments`, `${list.length} bölüm`])}</StatusBarItem>}
    >
      <div className="mx-auto max-w-2xl p-6">
        <WaveformPanel levels={levels(160)} progress={p.time / 19.5} height={56} />
        <AudioTimeline duration={19.5} value={p.time} onValueChange={p.seek} className="mt-2" />
        <PlaybackControls className="my-3" playing={p.playing} onPlayingChange={p.setPlaying} />
        <TranscriptionView
          segments={list}
          currentTime={p.time}
          onSeek={(t) => {
            p.seek(t)
            setActive(list.findLast((s) => s.start <= t)?.id ?? "s1")
          }}
        />
      </div>
    </InspectorWorkspace>
  )
}
export function SpeechToTextPage() {
  const x = useText()
  const adapter = React.useMemo(() => createDemoSpeechToText(phrases(x)), [x])
  return (
    <DashboardLayout
      className="mx-auto max-w-2xl"
      title={x(["Speech to text", "Konuşmadan metne"])}
      description={x([
        "Demo adapter: plays back prepared phrases, no microphone.",
        "Demo bağdaştırıcı: hazır cümleleri oynatır, mikrofon kullanmaz.",
      ])}
    >
      <TranscriptionPanel adapter={adapter} className="min-h-80" />
    </DashboardLayout>
  )
}
export function TextToSpeechPage() {
  const x = useText()
  const { number } = useLocale()
  const [text, setText] = React.useState(() =>
    x(["Good morning. Here is what changed overnight.", "Günaydın. Gece boyunca değişenler şöyle."]),
  )
  const [voice, setVoice] = React.useState("v1")
  return (
    <DashboardLayout className="mx-auto max-w-2xl" title={x(["Text to speech", "Metinden konuşmaya"])}>
      <div>
        <Textarea
          aria-label={x(["Text", "Metin"])}
          rows={8}
          maxLength={5000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <p className="text-muted-foreground mt-1 text-end text-xs tabular-nums">
          {number(text.length)} / {number(5000)}
        </p>
      </div>
      <VoiceSelectionPanel
        voices={voices}
        value={voice}
        onValueChange={setVoice}
        adapter={demoTextToSpeech}
        sample={[text, text]}
      />
    </DashboardLayout>
  )
}
export function VoiceLibraryPage() {
  const x = useText()
  const { lower } = useLocale()
  const [query, setQuery] = React.useState("")
  const [playing, setPlaying] = React.useState<string>()
  const abort = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => abort.current?.abort(), [])
  const shown = voices.filter((v) =>
    lower(`${v.name} ${v.description} ${v.labels?.join(" ")}`).includes(lower(query)),
  )
  const play = async (id: string) => {
    abort.current?.abort()
    if (playing === id) return setPlaying(undefined)
    const c = (abort.current = new AbortController())
    setPlaying(id)
    await demoTextToSpeech.speak("x".repeat(60), { voiceId: id, signal: c.signal }).catch(() => {})
    if (abort.current === c) setPlaying(undefined)
  }
  return (
    <DashboardLayout title={x(["Voices", "Sesler"])}>
      <SearchForm className="max-w-xs" value={query} onValueChange={setQuery} />
      <ul className="divide-separator divide-y border-y">
        {shown.map((v, i) => (
          <li key={v.id} className="flex items-center gap-4 py-3">
            <IconButton
              variant="outline"
              label={
                playing === v.id
                  ? x([`Stop ${v.name}`, `Durdur: ${v.name}`])
                  : x([`Preview ${v.name}`, `Dinle: ${v.name}`])
              }
              onClick={() => void play(v.id)}
            >
              {playing === v.id ? <SquareIcon /> : <PlayIcon />}
            </IconButton>
            <div className="w-40">
              <p className="text-sm font-medium">{v.name}</p>
              <p className="text-muted-foreground text-xs">{v.description}</p>
            </div>
            <WaveformPanel
              className="hidden flex-1 sm:block"
              levels={levels(80, i * 17)}
              height={28}
              progress={playing === v.id ? 1 : 0}
            />
          </li>
        ))}
      </ul>
      {!shown.length && <EmptyStatePanel title={["No voices match", "Eşleşen ses yok"]} />}
    </DashboardLayout>
  )
}
export function VoiceAgentPage() {
  const x = useText()
  const adapter = React.useMemo(() => createDemoSpeechToText(phrases(x)), [x])
  const [lines, setLines] = React.useState<string[]>([])
  const s = useSpeechToText(adapter, { onFinal: (t) => setLines((l) => [...l, t]) })
  return (
    <div className="flex size-full flex-col items-center justify-center gap-5 p-6 text-center">
      <Text variant="title">{x(["Front desk", "Ön büro"])}</Text>
      <p className="text-muted-foreground max-w-sm">
        {x([
          "Books meetings and answers simple questions by voice.",
          "Sesle toplantı ayarlar ve basit soruları yanıtlar.",
        ])}
      </p>
      <SpeechStatus state={s.state} />
      <LiveCaptions
        className="min-h-14 w-full max-w-lg"
        lines={[...lines, s.partial].filter(Boolean) as string[]}
      />
      <Button
        size="lg"
        variant={s.active ? "destructive" : "default"}
        onClick={() => (s.active ? void s.stop() : (setLines([]), void s.start()))}
      >
        {s.active ? <PhoneOffIcon /> : <MicIcon />}
        {x(s.active ? ["End call", "Aramayı bitir"] : ["Start call", "Aramayı başlat"])}
      </Button>
    </div>
  )
}
export function LiveCaptionPage() {
  const x = useText()
  const [size, setSize] = React.useState(28)
  const adapter = React.useMemo(() => createDemoSpeechToText(phrases(x)), [x])
  const [lines, setLines] = React.useState<string[]>([])
  const s = useSpeechToText(adapter, { onFinal: (t) => setLines((l) => [...l, t]) })
  return (
    <FullscreenWorkspace
      toolbar={
        <>
          <h1 className="text-sm font-medium">{x(["Live captions", "Canlı altyazı"])}</h1>
          <Slider
            aria-label={x(["Text size", "Yazı boyutu"])}
            className="ms-auto w-32"
            min={16}
            max={64}
            value={[size]}
            onValueChange={([v]) => setSize(v)}
          />
          <Button
            size="sm"
            variant={s.active ? "outline" : "default"}
            onClick={() => (s.active ? void s.stop() : void s.start())}
          >
            {x(s.active ? ["Stop", "Durdur"] : ["Start", "Başlat"])}
          </Button>
        </>
      }
    >
      <div className="flex h-full items-end p-8" style={{ fontSize: size, lineHeight: 1.35 }}>
        <LiveCaptions
          className="w-full text-[length:inherit]"
          maxLines={4}
          lines={
            lines.length || s.partial
              ? ([...lines, s.partial].filter(Boolean) as string[])
              : [x(["Captions appear here.", "Altyazılar burada görünür."])]
          }
        />
      </div>
    </FullscreenWorkspace>
  )
}
export function AudioDevicesPage() {
  const x = useText()
  const [d, set] = React.useState<{ input?: string; output?: string }>({})
  return (
    <DashboardLayout
      className="mx-auto max-w-2xl"
      title={x(["Audio devices", "Ses aygıtları"])}
      description={x([
        "Device names appear after you allow access.",
        "Aygıt adları izin verdikten sonra görünür.",
      ])}
    >
      <AudioSettings
        {...d}
        onInputChange={(input) => set({ ...d, input })}
        onOutputChange={(output) => set({ ...d, output })}
      />
      <RecordingPanel deviceId={d.input} />
    </DashboardLayout>
  )
}
export function AudioFileBrowserPage() {
  const x = useText()
  const { lower } = useLocale()
  const [id, setId] = React.useState<string>()
  const [query, setQuery] = React.useState("")
  const i = files.findIndex((f) => f.id === id)
  return (
    <MasterDetailLayout
      listLabel={x(["Audio files", "Ses dosyaları"])}
      showDetail={i >= 0}
      onBack={() => setId(undefined)}
      list={
        <div className="p-2">
          <SearchForm className="mb-2" value={query} onValueChange={setQuery} />
          <AudioFileList
            files={files.filter((f) => lower(f.name).includes(lower(query)))}
            value={id}
            onSelect={setId}
          />
        </div>
      }
      detail={
        i >= 0 ? (
          <div className="p-6">
            <AudioPlaybackPanel key={id} track={track(files[i], i)} />
            <SidebarSection title={x(["Transcript", "Metin"])} className="mt-6">
              <TranscriptionView segments={segments(x)} />
            </SidebarSection>
          </div>
        ) : (
          <EmptyStatePanel className="h-full" title={["Choose a file", "Bir dosya seçin"]} />
        )
      }
    />
  )
}
export const pages = {
  "audio-studio": AudioStudioPage,
  "audio-player": AudioPlayerPage,
  "voice-recorder": VoiceRecorderPage,
  "audio-editor": AudioEditorPage,
  "transcription-studio": TranscriptionStudioPage,
  "speech-to-text-studio": SpeechToTextPage,
  "text-to-speech-studio": TextToSpeechPage,
  "voice-library": VoiceLibraryPage,
  "voice-agent": VoiceAgentPage,
  "audio-device-configuration": AudioDevicesPage,
  "live-caption-workspace": LiveCaptionPage,
  "audio-file-browser": AudioFileBrowserPage,
}
