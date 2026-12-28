"use client"

import { formatDuration, useT } from "@kaiwen/ui-core"
import { PauseIcon, PlayIcon } from "lucide-react"
import * as React from "react"
import { IconButton } from "../ui/icon-button.tsx"
import { Slider } from "../ui/slider.tsx"
import type { Recording } from "./use-media.ts"
import { Waveform } from "./waveform.tsx"

const BARS = 160

/** Loudness of a recording as levels between 0 and 1. Undefined until decoded, or if the browser cannot decode it. */
function usePeaks(blob: Blob) {
  const [peaks, setPeaks] = React.useState<number[]>()
  React.useEffect(() => {
    if (typeof AudioContext === "undefined") return
    let current = true
    const context = new AudioContext()
    blob
      .arrayBuffer()
      .then((data) => context.decodeAudioData(data))
      .then((audio) => {
        const samples = audio.getChannelData(0)
        const size = Math.max(1, Math.floor(samples.length / BARS))
        const levels = Array.from({ length: BARS }, (_, i) => {
          let max = 0
          for (let s = i * size; s < Math.min(samples.length, (i + 1) * size); s++)
            max = Math.max(max, Math.abs(samples[s]!))
          return max
        })
        const loudest = Math.max(...levels, 0.05)
        if (current) setPeaks(levels.map((v) => v / loudest))
      })
      .catch(() => {})
      .finally(() => void context.close())
    return () => {
      current = false
    }
  }, [blob])
  return peaks
}

/**
 * Plays a finished recording. Browsers report no length for a file that was just recorded, so the measured one is used.
 * Recordings have no caption track; the transcript components cover that need.
 */
export function RecordingPlayer({ recording }: { recording: Recording }) {
  const t = useT()
  const audio = React.useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = React.useState(false)
  const [time, setTime] = React.useState(0)
  const peaks = usePeaks(recording.blob)
  const duration = Math.max(recording.duration, 0.1)
  React.useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function tick() {
      if (audio.current) setTime(audio.current.currentTime)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])
  const played = Math.min(1, time / duration)
  return (
    <div data-slot="recording-player" className="flex min-w-0 items-center gap-3">
      <audio
        ref={audio}
        src={recording.url}
        className="hidden"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setTime(0)}
      />
      <IconButton
        size="md"
        variant="outline"
        label={t(playing ? "audio.pause" : "audio.play")}
        onClick={() => (playing ? audio.current?.pause() : void audio.current?.play())}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </IconButton>
      <div className="min-w-0 flex-1">
        {peaks && (
          <div className="relative mb-1.5 h-8" aria-hidden>
            <Waveform data={peaks} height={32} barWidth={2} barColor="var(--audio-wave)" fadeEdges={false} />
            <div
              className="absolute inset-0 rtl:-scale-x-100"
              style={{ clipPath: `inset(0 ${(1 - played) * 100}% 0 0)` }}
            >
              <Waveform
                data={peaks}
                height={32}
                barWidth={2}
                barColor="var(--audio-wave-active)"
                fadeEdges={false}
                className="rtl:-scale-x-100"
              />
            </div>
          </div>
        )}
        <Slider
          aria-label={t("audio.seek")}
          value={[Math.min(time, duration)]}
          max={duration}
          step={0.05}
          onValueChange={([v = 0]) => {
            if (audio.current) audio.current.currentTime = v
            setTime(v)
          }}
        />
      </div>
      <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
        {formatDuration(time)} / {formatDuration(recording.duration)}
      </span>
    </div>
  )
}
