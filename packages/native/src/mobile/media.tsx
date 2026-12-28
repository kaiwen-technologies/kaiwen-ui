import {
  formatDuration,
  useT,
  type SpeechSession,
  type SpeechState,
  type SpeechToTextAdapter,
} from "@kaiwen/ui-core"
import {
  CameraIcon,
  FileIcon,
  ImageIcon,
  MicIcon,
  PaperclipIcon,
  PauseIcon,
  PlayIcon,
  SquareIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react-native"
import * as React from "react"
import { Pressable, View, type ViewProps } from "react-native"
import { cn } from "../lib/utils.ts"
import { Button } from "../ui/button.tsx"
import { Icon } from "../ui/icon.tsx"
import { Text } from "../ui/text.tsx"
import { IconButton } from "./navigation.tsx"
import { ActionSheet } from "./overlays.tsx"

export interface PickedFile {
  uri: string
  name: string
  size?: number
  mimeType?: string
}
/** Resolves to an empty list when the user cancels. */
export type PickFiles = () => Promise<PickedFile[]>

function usePick(onPick: (files: PickedFile[]) => void, onError?: (error: Error) => void) {
  const [busy, setBusy] = React.useState(false)
  const run = async (pick: PickFiles) => {
    setBusy(true)
    try {
      const files = await pick()
      if (files.length) onPick(files)
    } catch (e) {
      onError?.(e instanceof Error ? e : new Error(String(e)))
    } finally {
      setBusy(false)
    }
  }
  return { busy, run }
}
export interface FilePickerProps {
  pick: PickFiles
  onPick: (files: PickedFile[]) => void
  onError?: (error: Error) => void
  label?: string
  disabled?: boolean
}
/** The platform picker is injected, so the component carries no native module of its own. */
export function FilePicker({ pick, onPick, onError, label, disabled }: FilePickerProps) {
  const t = useT()
  const { busy, run } = usePick(onPick, onError)
  return (
    <Button variant="outline" disabled={disabled || busy} aria-busy={busy} onPress={() => void run(pick)}>
      <Icon as={PaperclipIcon} className="size-4" />
      <Text>{label ?? t("media.file")}</Text>
    </Button>
  )
}
export interface MediaPickerProps extends Omit<FilePickerProps, "pick"> {
  sources: { photo?: PickFiles; camera?: PickFiles; file?: PickFiles }
}
/** Icon button opening a sheet with the available sources. Permissions are requested by the source, after the tap. */
export function MediaPicker({ sources, onPick, onError, label, disabled }: MediaPickerProps) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const { busy, run } = usePick(onPick, onError)
  const icons: Record<keyof typeof sources, LucideIcon> = {
    photo: ImageIcon,
    camera: CameraIcon,
    file: FileIcon,
  }
  return (
    <>
      <IconButton
        icon={PaperclipIcon}
        label={label ?? t("media.pick")}
        disabled={disabled || busy}
        onPress={() => setOpen(true)}
      />
      <ActionSheet
        open={open}
        onOpenChange={setOpen}
        title={label ?? t("media.pick")}
        actions={(["photo", "camera", "file"] as const).flatMap((id) => {
          const pick = sources[id]
          return pick ? [{ id, label: t(`media.${id}`), icon: icons[id], onPress: () => void run(pick) }] : []
        })}
      />
    </>
  )
}

/** Levels between 0 and 1, newest last. */
export function AudioLevels({
  levels,
  bars = 32,
  active,
  className,
  ...props
}: { levels: number[]; bars?: number; active?: boolean } & ViewProps) {
  const t = useT()
  const shown = [...Array<number>(Math.max(0, bars - levels.length)).fill(0), ...levels.slice(-bars)]
  return (
    <View
      role="img"
      aria-label={t("audio.live")}
      className={cn("h-8 flex-row items-center gap-0.5", className)}
      {...props}
    >
      {shown.map((v, i) => (
        <View
          key={i}
          className={cn("min-w-0.5 flex-1 rounded-full", active ? "bg-audio-recording" : "bg-audio-wave")}
          style={{ height: `${Math.max(8, Math.min(1, v) * 100)}%` }}
        />
      ))}
    </View>
  )
}

/** Recording engine contract. `createExpoRecorder` in "@kaiwen/ui-native/expo" implements it. */
export interface RecorderAdapter {
  /** Must ask for permission itself; reject when it is refused. */
  start(onLevel: (level: number) => void): Promise<void>
  pause(): Promise<void>
  resume(): Promise<void>
  stop(): Promise<{ uri: string; duration: number }>
}
export interface AudioRecorderProps extends ViewProps {
  adapter: RecorderAdapter
  onComplete: (recording: { uri: string; duration: number }) => void
  onError?: (error: Error) => void
}
type RecorderState = "idle" | "starting" | "recording" | "paused" | "saving"
export function AudioRecorder({ adapter, onComplete, onError, className, ...props }: AudioRecorderProps) {
  const t = useT()
  const [state, setState] = React.useState<RecorderState>("idle")
  const [seconds, setSeconds] = React.useState(0)
  const [levels, setLevels] = React.useState<number[]>([])
  const [error, setError] = React.useState<string>()
  const live = React.useRef({ mounted: true, running: false })
  React.useEffect(() => {
    const ref = live.current
    ref.mounted = true
    return () => {
      ref.mounted = false
      if (ref.running) void adapter.stop().catch(() => {})
    }
  }, [adapter])
  React.useEffect(() => {
    if (state !== "recording") return
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [state])
  const fail = (e: unknown) => {
    live.current.running = false
    const err = e instanceof Error ? e : new Error(String(e))
    setState("idle")
    setError(err.message)
    onError?.(err)
  }
  async function start() {
    setError(undefined)
    setState("starting")
    setSeconds(0)
    setLevels([])
    try {
      await adapter.start((l) => live.current.mounted && setLevels((prev) => [...prev.slice(-63), l]))
      live.current.running = true
      // The screen may be gone by the time the permission dialog is answered.
      if (!live.current.mounted) {
        live.current.running = false
        await adapter.stop()
        return
      }
      setState("recording")
    } catch (e) {
      fail(e)
    }
  }
  async function toggle() {
    try {
      await (state === "paused" ? adapter.resume() : adapter.pause())
      setState(state === "paused" ? "recording" : "paused")
    } catch (e) {
      fail(e)
    }
  }
  async function stop() {
    setState("saving")
    try {
      live.current.running = false
      const result = await adapter.stop()
      setState("idle")
      onComplete(result)
    } catch (e) {
      fail(e)
    }
  }
  const active = state === "recording" || state === "paused"
  return (
    <View className={cn("gap-2 rounded-lg border border-border bg-card p-3", className)} {...props}>
      <View className="flex-row items-center gap-3">
        <AudioLevels levels={levels} active={state === "recording"} className="flex-1" />
        <Text className="text-sm tabular-nums" aria-label={formatDuration(seconds)}>
          {formatDuration(seconds)}
        </Text>
        {active && (
          <IconButton
            icon={state === "paused" ? PlayIcon : PauseIcon}
            label={t(state === "paused" ? "audio.record" : "audio.pause")}
            onPress={() => void toggle()}
          />
        )}
        <IconButton
          icon={active ? SquareIcon : MicIcon}
          label={t(active ? "audio.stop" : "audio.record")}
          disabled={state === "starting" || state === "saving"}
          onPress={() => void (active ? stop() : start())}
          iconClassName={active ? "text-audio-recording" : undefined}
        />
      </View>
      <Text role="status" className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>
        {error ??
          (state === "recording"
            ? t("audio.recording")
            : state === "paused"
              ? t("audio.paused")
              : state === "idle"
                ? t("speech.idle")
                : t("audio.processing"))}
      </Text>
    </View>
  )
}

/** Push-to-start dictation over any speech engine. The microphone is touched only after a tap. */
export function VoiceInput({
  adapter,
  onTranscript,
  onError,
  variant = "outline",
  className,
  ...props
}: {
  adapter: SpeechToTextAdapter
  onTranscript: (text: string) => void
  onError?: (error: Error) => void
  /** "ghost" fits next to other icon buttons, such as in a ChatComposer. */
  variant?: "outline" | "ghost"
} & ViewProps) {
  const t = useT()
  const [state, setState] = React.useState<SpeechState>("idle")
  const [partial, setPartial] = React.useState("")
  const session = React.useRef<SpeechSession | null>(null)
  const run = React.useRef(0)
  React.useEffect(
    () => () => {
      run.current++
      session.current?.cancel()
    },
    [],
  )
  const busy = state !== "idle" && state !== "error"
  async function start() {
    const id = ++run.current
    const current = () => run.current === id
    setState("connecting")
    setPartial("")
    const failed = (e: unknown) => {
      if (current()) {
        session.current = null
        setState("error")
        onError?.(e instanceof Error ? e : new Error(String(e)))
      }
    }
    try {
      const next = await adapter.start({
        onPartial: (x) => current() && setPartial(x),
        onFinal: (x) => {
          if (current()) {
            setPartial("")
            onTranscript(x)
          }
        },
        onStateChange: (s) => current() && setState(s),
        onError: failed,
      })
      if (!current()) return next.cancel()
      session.current = next
    } catch (e) {
      failed(e)
    }
  }
  async function stop() {
    const s = session.current
    session.current = null
    if (s) await s.stop().catch(() => {})
    else run.current++
    setState("idle")
  }
  return (
    <View className={cn("flex-row items-center gap-2", className)} {...props}>
      <Pressable
        role="button"
        aria-label={t(busy ? "audio.stop" : "voice.dictate")}
        aria-pressed={busy}
        onPress={() => void (busy ? stop() : start())}
        className={cn(
          "size-(--k-control) items-center justify-center active:bg-accent",
          variant === "outline" ? "rounded-full border border-border" : "rounded-md",
          variant === "outline" && busy && "border-audio-recording",
        )}
      >
        <Icon
          as={busy ? XIcon : MicIcon}
          className={cn(
            "size-5",
            variant === "ghost" && "text-muted-foreground",
            busy && "text-audio-recording",
          )}
        />
      </Pressable>
      {state !== "idle" && (
        <Text role="status" numberOfLines={2} className="min-w-0 flex-1 text-sm text-muted-foreground">
          {partial || t(`speech.${state}`)}
        </Text>
      )}
    </View>
  )
}
