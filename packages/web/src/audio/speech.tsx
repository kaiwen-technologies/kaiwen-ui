"use client"

import {
  formatDuration,
  useT,
  type SpeechSession,
  type SpeechState,
  type SpeechToTextAdapter,
  type TranscriptSegment,
  type VoiceOption,
} from "@kaiwen-ui/core"
import { ChevronsUpDownIcon, MicIcon, PlayIcon, SquareIcon } from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Button } from "../ui/button.tsx"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandGroup,
} from "../ui/command.tsx"
import { IconButton } from "../ui/icon-button.tsx"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover.tsx"
import { Textarea } from "../ui/textarea.tsx"
import { BarVisualizer } from "./bar-visualizer.tsx"

/** Drives any SpeechToTextAdapter. Final text is delivered through onFinal; partial text is returned. */
export function useSpeechToText(
  adapter: SpeechToTextAdapter,
  { onFinal }: { onFinal?: (text: string) => void } = {},
) {
  const [state, setState] = React.useState<SpeechState>("idle")
  const [partial, setPartial] = React.useState("")
  const [error, setError] = React.useState<Error | null>(null)
  const session = React.useRef<SpeechSession | null>(null)
  const run = React.useRef(0)
  const final = React.useRef(onFinal)
  React.useEffect(() => {
    final.current = onFinal
  })
  React.useEffect(
    () => () => {
      run.current++
      session.current?.cancel()
    },
    [],
  )
  const fail = (e: unknown) => {
    session.current = null
    setPartial("")
    setError(e instanceof Error ? e : new Error(String(e)))
    setState("error")
  }
  const start = async () => {
    if (state !== "idle" && state !== "error") return
    const id = ++run.current
    const live =
      <A extends unknown[]>(f: (...a: A) => void) =>
      (...a: A) =>
        void (id === run.current && f(...a))
    setError(null)
    setState("connecting")
    try {
      const next = await adapter.start({
        onPartial: live(setPartial),
        onFinal: live((text: string) => {
          setPartial("")
          final.current?.(text)
        }),
        onStateChange: live(setState),
        onError: live(fail),
      })
      if (id !== run.current) next.cancel()
      else session.current = next
    } catch (e) {
      if (id === run.current) fail(e)
    }
  }
  const stop = async () => {
    const current = session.current
    session.current = null
    try {
      if (current) await current.stop()
      else run.current++
      setPartial("")
      setState("idle")
    } catch (e) {
      fail(e)
    }
  }
  return { state, partial, error, start, stop, active: state !== "idle" && state !== "error" }
}

const visualizerState = {
  idle: undefined,
  error: undefined,
  connecting: "connecting",
  listening: "listening",
  thinking: "thinking",
  speaking: "speaking",
} as const

export function SpeechStatus({
  state,
  className,
  ...props
}: { state: SpeechState } & React.ComponentProps<"div">) {
  const t = useT()
  const moving = visualizerState[state]
  return (
    <div
      data-slot="speech-status"
      data-state={state}
      role="status"
      className={cn(
        "text-muted-foreground flex items-center gap-2 text-sm",
        state === "error" && "text-destructive",
        className,
      )}
      {...props}
    >
      {moving && (
        <BarVisualizer
          aria-hidden
          state={moving}
          demo
          barCount={5}
          minHeight={20}
          maxHeight={100}
          centerAlign
          className="h-3.5 w-6 shrink-0 gap-0.5 rounded-none bg-transparent p-0 [&>*]:min-w-0"
        />
      )}
      {t(`speech.${state}`)}
    </div>
  )
}

export interface VoiceInputProps extends Omit<React.ComponentProps<typeof Button>, "onClick"> {
  adapter: SpeechToTextAdapter
  onTranscript: (text: string) => void
}
/** Press-to-dictate button. The adapter decides which engine runs and when the microphone opens. */
export function VoiceInput({ adapter, onTranscript, className, ...props }: VoiceInputProps) {
  const t = useT()
  const speech = useSpeechToText(adapter, { onFinal: onTranscript })
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={speech.active}
      className={className}
      onClick={() => void (speech.active ? speech.stop() : speech.start())}
      {...props}
    >
      {speech.active ? <SquareIcon /> : <MicIcon />}
      <span aria-live="polite">
        {speech.active || speech.error ? t(`speech.${speech.state}`) : t("voice.dictate")}
      </span>
    </Button>
  )
}

export interface DictationInputProps extends Omit<
  React.ComponentProps<typeof Textarea>,
  "value" | "onChange"
> {
  adapter: SpeechToTextAdapter
  value: string
  onValueChange: (value: string) => void
}
export function DictationInput({ adapter, value, onValueChange, className, ...props }: DictationInputProps) {
  const latest = React.useRef(value)
  React.useEffect(() => {
    latest.current = value
  }, [value])
  const t = useT()
  const speech = useSpeechToText(adapter, {
    onFinal: (text) => {
      latest.current = `${latest.current}${latest.current && !/\s$/.test(latest.current) ? " " : ""}${text}`
      onValueChange(latest.current)
    },
  })
  return (
    <div data-slot="dictation-input" className={cn("flex flex-col gap-2", className)}>
      <Textarea value={value} onChange={(e) => onValueChange(e.target.value)} {...props} />
      <div className="flex items-center gap-2">
        <IconButton
          variant="outline"
          label={t(speech.active ? "audio.stop" : "voice.dictate")}
          aria-pressed={speech.active}
          onClick={() => void (speech.active ? speech.stop() : speech.start())}
        >
          {speech.active ? <SquareIcon /> : <MicIcon />}
        </IconButton>
        {speech.partial ? (
          <p className="text-muted-foreground min-w-0 truncate text-sm">{speech.partial}</p>
        ) : (
          <SpeechStatus state={speech.state} />
        )}
      </div>
    </div>
  )
}

export interface VoicePickerProps {
  voices: VoiceOption[]
  value?: string
  onValueChange?: (id: string) => void
  /** Omit to hide preview buttons. */
  onPreview?: (voice: VoiceOption) => void
  placeholder?: string
  className?: string
}
export function VoicePicker({
  voices,
  value,
  onValueChange,
  onPreview,
  placeholder,
  className,
}: VoicePickerProps) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const selected = voices.find((v) => v.id === value)
  return (
    <div data-slot="voice-picker" className={cn("flex min-w-0 items-center gap-1", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={placeholder ?? t("voice.select")}
            className="min-w-48 flex-1 justify-between"
          >
            <span className={cn("truncate", !selected && "text-muted-foreground")}>
              {selected?.name ?? placeholder ?? t("voice.select")}
            </span>
            <ChevronsUpDownIcon className="text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
          <Command>
            <CommandInput placeholder={t("voice.search")} />
            <CommandList>
              <CommandEmpty>{t("common.noResults")}</CommandEmpty>
              <CommandGroup>
                {voices.map((v) => (
                  <CommandItem
                    key={v.id}
                    value={v.id}
                    data-checked={v.id === value}
                    keywords={[v.name, ...(v.labels ?? [])]}
                    onSelect={() => {
                      onValueChange?.(v.id)
                      setOpen(false)
                    }}
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate">{v.name}</span>
                      {(v.description || v.labels) && (
                        <span className="text-muted-foreground truncate text-xs">
                          {v.description ?? v.labels?.join(", ")}
                        </span>
                      )}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {onPreview && (
        <IconButton
          label={t("voice.preview")}
          disabled={!selected}
          onClick={() => selected && onPreview(selected)}
        >
          <PlayIcon />
        </IconButton>
      )}
    </div>
  )
}

export interface TranscriptionViewProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  segments: TranscriptSegment[]
  /** Unfinished text from a streaming engine, shown after the last segment. */
  partial?: string
  currentTime?: number
  onSeek?: (seconds: number) => void
}
/** Speaker-labelled transcript. Handles finished and streaming transcription. */
export function TranscriptionView({
  segments,
  partial,
  currentTime,
  onSeek,
  className,
  ...props
}: TranscriptionViewProps) {
  const t = useT()
  if (!segments.length && !partial)
    return <p className={cn("text-muted-foreground p-4 text-sm", className)}>{t("transcript.empty")}</p>
  return (
    <div
      data-slot="transcription-view"
      role="log"
      aria-label={t("transcript.label")}
      aria-live={partial === undefined ? "off" : "polite"}
      className={cn("flex flex-col gap-1 text-md leading-(--k-leading-content)", className)}
      {...props}
    >
      {segments.map((s, i) => {
        const active = currentTime !== undefined && currentTime >= s.start && currentTime < s.end
        const time = <time className="text-subtle-foreground text-xs">{formatDuration(s.start)}</time>
        return (
          <div
            key={s.id}
            data-active={active}
            className="data-[active=true]:bg-surface-selected grid grid-cols-[3.5rem_1fr] items-baseline gap-2 rounded-md px-2 py-1"
          >
            {onSeek ? (
              <button
                type="button"
                className="focus-visible:ring-ring rounded-sm text-start outline-none focus-visible:ring-2"
                onClick={() => onSeek(s.start)}
              >
                {time}
              </button>
            ) : (
              time
            )}
            <p>
              {s.speaker && s.speaker !== segments[i - 1]?.speaker && (
                <span className="block text-sm font-medium">{s.speaker}</span>
              )}
              {s.text}
            </p>
          </div>
        )
      })}
      {partial && <p className="text-muted-foreground ps-18 pe-2">{partial}</p>}
    </div>
  )
}

/** Shows the last lines of live speech, e.g. over video or in a compact window. */
export function LiveCaptions({
  lines,
  maxLines = 2,
  className,
  ...props
}: { lines: string[]; maxLines?: number } & React.ComponentProps<"div">) {
  const t = useT()
  return (
    <div
      data-slot="live-captions"
      role="log"
      aria-live="polite"
      aria-label={t("transcript.captions")}
      className={cn(
        "bg-surface-elevated text-foreground rounded-lg border px-4 py-2 text-center text-lg text-balance",
        className,
      )}
      {...props}
    >
      {lines.slice(-maxLines).map((line, i) => (
        <p key={lines.length - i}>{line}</p>
      ))}
    </div>
  )
}
