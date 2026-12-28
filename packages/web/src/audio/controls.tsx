"use client"

import { formatDuration, useLocale, useT } from "@kaiwen-ui/core"
import {
  FileAudioIcon,
  MicIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SquareIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Button } from "../ui/button.tsx"
import { IconButton } from "../ui/icon-button.tsx"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item.tsx"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../ui/select.tsx"
import { Slider } from "../ui/slider.tsx"
import {
  AudioPlayerButton,
  AudioPlayerDuration,
  AudioPlayerProgress,
  AudioPlayerSpeed,
  AudioPlayerTime,
} from "./audio-player.tsx"
import { LiveWaveform } from "./live-waveform.tsx"
import { RecordingPlayer } from "./recording-player.tsx"
import { useAudioRecorder, useMediaDevices, type Recording } from "./use-media.ts"

export interface VolumeControlProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** 0–1 */
  value: number
  onValueChange: (value: number) => void
  muted?: boolean
  onMutedChange?: (muted: boolean) => void
}
export function VolumeControl({
  value,
  onValueChange,
  muted = false,
  onMutedChange,
  className,
  ...props
}: VolumeControlProps) {
  const t = useT()
  const silent = muted || value === 0
  const Icon = silent ? VolumeXIcon : value < 0.5 ? Volume1Icon : Volume2Icon
  return (
    <div data-slot="volume-control" className={cn("flex w-36 items-center gap-2", className)} {...props}>
      <IconButton
        label={t(muted ? "audio.unmute" : "audio.mute")}
        disabled={!onMutedChange}
        onClick={() => onMutedChange?.(!muted)}
      >
        <Icon />
      </IconButton>
      <Slider
        aria-label={t("audio.volume")}
        value={[muted ? 0 : Math.round(value * 100)]}
        max={100}
        onValueChange={([v = 0]) => {
          if (muted && v > 0) onMutedChange?.(false)
          onValueChange(v / 100)
        }}
      />
    </div>
  )
}

export interface AudioDeviceSelectorProps {
  kind: "audioinput" | "audiooutput"
  value?: string
  onValueChange?: (deviceId: string) => void
  className?: string
  disabled?: boolean
}
const DEFAULT_DEVICE = "default"
const REQUEST_ACCESS = "request-access"

/** Lists devices without prompting; asks for permission only when the user picks that entry in the list. */
export function AudioDeviceSelector({
  kind,
  value,
  onValueChange,
  className,
  disabled,
}: AudioDeviceSelectorProps) {
  const t = useT()
  const { devices, permission, requestAccess } = useMediaDevices(kind)
  const label = t(kind === "audioinput" ? "audio.selectMicrophone" : "audio.selectSpeaker")
  const rest = devices.filter((d) => d.deviceId !== DEFAULT_DEVICE)
  const locked = permission === "prompt" || permission === "denied"
  return (
    <Select
      value={value ?? DEFAULT_DEVICE}
      onValueChange={(id) => (id === REQUEST_ACCESS ? void requestAccess() : onValueChange?.(id))}
      disabled={disabled || permission === "unsupported"}
    >
      <SelectTrigger className={cn("w-56", className)} aria-label={label}>
        <span className="flex min-w-0 items-center gap-2">
          {kind === "audioinput" ? <MicIcon /> : <Volume2Icon />}
          <SelectValue placeholder={label} />
        </span>
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectGroup>
          <SelectItem value={DEFAULT_DEVICE}>{t("audio.defaultDevice")}</SelectItem>
          {!locked &&
            rest.map((d, i) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>
                {d.label || `${t(kind === "audioinput" ? "audio.microphone" : "audio.speaker")} ${i + 1}`}
              </SelectItem>
            ))}
        </SelectGroup>
        {locked && (
          <>
            <SelectSeparator />
            <SelectGroup>
              <SelectItem value={REQUEST_ACCESS} disabled={permission === "denied"}>
                {t(permission === "denied" ? "audio.permissionDenied" : "audio.permissionNeeded")}
              </SelectItem>
            </SelectGroup>
          </>
        )}
      </SelectContent>
    </Select>
  )
}
export const MicSelector = (props: Omit<AudioDeviceSelectorProps, "kind">) => (
  <AudioDeviceSelector kind="audioinput" {...props} />
)
export const SpeakerSelector = (props: Omit<AudioDeviceSelectorProps, "kind">) => (
  <AudioDeviceSelector kind="audiooutput" {...props} />
)

export interface RecordingIndicatorProps extends React.ComponentProps<"div"> {
  state?: "recording" | "paused"
  elapsed?: number
}
export function RecordingIndicator({
  state = "recording",
  elapsed,
  className,
  ...props
}: RecordingIndicatorProps) {
  const t = useT()
  return (
    <div
      data-slot="recording-indicator"
      data-state={state}
      className={cn("flex items-center gap-2 text-sm", className)}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "size-2 rounded-full",
          state === "recording"
            ? "bg-audio-recording animate-pulse motion-reduce:animate-none"
            : "border-muted-foreground border",
        )}
      />
      <span role="status">{t(state === "recording" ? "audio.recording" : "audio.paused")}</span>
      {elapsed !== undefined && <time className="text-muted-foreground">{formatDuration(elapsed)}</time>}
    </div>
  )
}

export interface VoiceActivityIndicatorProps extends React.ComponentProps<"span"> {
  active: boolean
  /** 0–1 level. Write to it at audio rate; it updates the DOM without React renders. */
  levelRef?: React.RefObject<number>
}
export function VoiceActivityIndicator({
  active,
  levelRef,
  className,
  ...props
}: VoiceActivityIndicatorProps) {
  const t = useT()
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    if (!active || !levelRef) return
    let frame = requestAnimationFrame(function tick() {
      ref.current?.style.setProperty("--level", String(Math.min(1, Math.max(0, levelRef.current))))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [active, levelRef])
  return (
    <span
      ref={ref}
      role="img"
      aria-label={t(active ? "audio.speaking" : "audio.silent")}
      data-active={active}
      className={cn("inline-flex h-3.5 items-center gap-0.5", className)}
      {...props}
    >
      {[0.6, 1, 0.75].map((k, i) => (
        <span
          key={i}
          className={cn(
            "h-full w-0.5 origin-center rounded-xs",
            active ? "bg-success" : "bg-muted-foreground",
          )}
          style={{
            transform: active ? `scaleY(calc(0.25 + var(--level, 0.6) * ${k * 0.75}))` : "scaleY(0.2)",
          }}
        />
      ))}
    </span>
  )
}

export interface AudioRecorderProps extends Omit<React.ComponentProps<"div">, "onError"> {
  deviceId?: string
  onComplete?: (recording: Recording) => void
}
export function AudioRecorder({ deviceId, onComplete, className, ...props }: AudioRecorderProps) {
  const t = useT()
  const r = useAudioRecorder({ deviceId, onComplete })
  const live = r.state === "recording" || r.state === "paused"
  return (
    <div
      data-slot="audio-recorder"
      data-state={r.state}
      className={cn("flex w-full min-w-0 flex-col gap-2 rounded-lg border p-3", className)}
      {...props}
    >
      {live ? (
        <>
          <LiveWaveform
            active={r.state === "recording" && !!r.stream}
            stream={r.stream}
            height={48}
            mode="scrolling"
            barColor="var(--audio-wave-active)"
          />
          <div className="flex min-h-(--k-control) items-center gap-2">
            <RecordingIndicator
              state={r.state === "paused" ? "paused" : "recording"}
              elapsed={r.elapsed}
              className="me-auto"
            />
            <IconButton
              label={t(r.state === "paused" ? "audio.record" : "audio.pause")}
              onClick={r.state === "paused" ? r.resume : r.pause}
            >
              {r.state === "paused" ? <MicIcon /> : <PauseIcon />}
            </IconButton>
            <IconButton label={t("audio.stop")} variant="destructive" onClick={r.stop}>
              <SquareIcon />
            </IconButton>
          </div>
        </>
      ) : (
        <>
          {r.recording && <RecordingPlayer key={r.recording.url} recording={r.recording} />}
          <div className={cn("flex min-h-(--k-control) items-center gap-2", r.recording && "border-t pt-2")}>
            <span
              className={cn("me-auto text-sm", r.error ? "text-destructive" : "text-muted-foreground")}
              role={r.error ? "alert" : undefined}
            >
              {r.error
                ? t(r.error.message === "unsupported" ? "audio.unsupported" : "audio.permissionDenied")
                : !r.recording && t("speech.idle")}
            </span>
            <Button variant="outline" onClick={() => void r.start()} disabled={r.state === "requesting"}>
              <MicIcon />
              {t("audio.record")}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

export interface PlaybackControlsProps extends React.ComponentProps<"div"> {
  playing: boolean
  onPlayingChange: (playing: boolean) => void
  onPrevious?: () => void
  onNext?: () => void
}
/** Presentational transport controls for custom engines. For <audio> playback use AudioTransport. */
export function PlaybackControls({
  playing,
  onPlayingChange,
  onPrevious,
  onNext,
  className,
  ...props
}: PlaybackControlsProps) {
  const t = useT()
  return (
    <div data-slot="playback-controls" className={cn("flex items-center gap-1", className)} {...props}>
      {onPrevious && (
        <IconButton label={t("common.previous")} onClick={onPrevious}>
          <SkipBackIcon className="rtl:-scale-x-100" />
        </IconButton>
      )}
      <IconButton
        size="md"
        variant="outline"
        label={t(playing ? "audio.pause" : "audio.play")}
        onClick={() => onPlayingChange(!playing)}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </IconButton>
      {onNext && (
        <IconButton label={t("common.next")} onClick={onNext}>
          <SkipForwardIcon className="rtl:-scale-x-100" />
        </IconButton>
      )}
    </div>
  )
}

/** Ready-made player row. Needs an AudioPlayerProvider above it. */
export function AudioTransport({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="audio-transport"
      className={cn("flex w-full min-w-0 items-center gap-3", className)}
      {...props}
    >
      <AudioPlayerButton variant="outline" size="icon" />
      <AudioPlayerTime />
      <AudioPlayerProgress className="flex-1" />
      <AudioPlayerDuration />
      <AudioPlayerSpeed size="icon-sm" />
    </div>
  )
}

export interface AudioTimelineProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  duration: number
  value: number
  onValueChange?: (seconds: number) => void
  markers?: { time: number; label: string }[]
}
/** Ruler with ticks, markers and a keyboard-operable playhead. */
export function AudioTimeline({
  duration,
  value,
  onValueChange,
  markers = [],
  className,
  ...props
}: AudioTimelineProps) {
  const t = useT()
  const safe = Math.max(duration, 0.001)
  const step = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600].find((s) => safe / s <= 8) ?? safe / 8
  const ticks = Array.from({ length: Math.floor(safe / step) + 1 }, (_, i) => i * step)
  const at = (s: number) => ({ insetInlineStart: `${(s / safe) * 100}%` })
  return (
    <div data-slot="audio-timeline" className={cn("flex w-full flex-col gap-1", className)} {...props}>
      <div className="text-subtle-foreground relative h-5 text-2xs tabular-nums" aria-hidden>
        {ticks.map((s) => (
          <span key={s} className="border-border absolute bottom-0 border-s ps-1 leading-4" style={at(s)}>
            {s / safe < 0.96 && formatDuration(s)}
          </span>
        ))}
        {markers.map((m) => (
          <span
            key={`${m.time}-${m.label}`}
            title={m.label}
            className="bg-brand absolute bottom-0 h-2 w-0.5"
            style={at(m.time)}
          />
        ))}
      </div>
      <Slider
        aria-label={t("audio.seek")}
        value={[value]}
        max={safe}
        step={0.1}
        onValueChange={([v = 0]) => onValueChange?.(v)}
      />
    </div>
  )
}

export interface AudioFilePreviewProps extends React.ComponentProps<typeof Item> {
  name: string
  duration?: number
  size?: never
  bytes?: number
  actions?: React.ReactNode
}
export function AudioFilePreview({ name, duration, bytes, actions, ...props }: AudioFilePreviewProps) {
  const { fileSize } = useLocale()
  const meta = [
    duration !== undefined && formatDuration(duration),
    bytes !== undefined && fileSize(bytes),
  ].filter(Boolean)
  return (
    <Item size="sm" variant="outline" {...props}>
      <ItemMedia variant="icon">
        <FileAudioIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle className="truncate">{name}</ItemTitle>
        {meta.length > 0 && <ItemDescription className="tabular-nums">{meta.join(" · ")}</ItemDescription>}
      </ItemContent>
      {actions && <ItemActions>{actions}</ItemActions>}
    </Item>
  )
}
