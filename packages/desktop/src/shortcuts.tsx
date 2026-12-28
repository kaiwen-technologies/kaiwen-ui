"use client"

import { useT } from "@kaiwen-ui/core"
import { Button, cn, Kbd, KbdGroup } from "@kaiwen-ui/web"
import * as React from "react"

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)
const order = ["Ctrl", "Meta", "Alt", "Shift"]
const alias: Record<string, string> = {
  control: "Ctrl",
  ctrl: "Ctrl",
  cmd: "Meta",
  command: "Meta",
  meta: "Meta",
  win: "Meta",
  option: "Alt",
  alt: "Alt",
  shift: "Shift",
  esc: "Escape",
  escape: "Escape",
  space: "Space",
  " ": "Space",
  plus: "+",
}
const keyName = (k: string) =>
  alias[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k[0]!.toUpperCase() + k.slice(1))

/** Canonical form such as "Ctrl+Shift+P". "Mod" becomes Meta on macOS and Ctrl elsewhere. */
export function normalizeShortcut(shortcut: string, mac = isMac()): string {
  const parts = shortcut
    .replace(/\+\+$/, "+plus")
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (p.toLowerCase() === "mod" ? (mac ? "Meta" : "Ctrl") : keyName(p)))
  const mods = order.filter((m) => parts.includes(m))
  return [...mods, ...parts.filter((p) => !order.includes(p))].join("+")
}
export function shortcutFromEvent(
  e: Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">,
): string | null {
  if (["Control", "Meta", "Alt", "Shift", "AltGraph", "Dead", "Process"].includes(e.key)) return null
  // With modifiers, letters and digits come from the physical key so Alt/Shift do not change them.
  const physical = /^(?:Key([A-Z])|Digit(\d))$/.exec(e.code ?? "")
  const letter = e.key.length === 1 && /[a-z]/i.test(e.key) ? e.key.toUpperCase() : null
  const key =
    letter ?? ((e.altKey || e.shiftKey) && physical ? (physical[1] ?? physical[2])! : keyName(e.key))
  return [e.ctrlKey && "Ctrl", e.metaKey && "Meta", e.altKey && "Alt", e.shiftKey && "Shift", key]
    .filter(Boolean)
    .join("+")
}
const editable = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

export interface ShortcutBinding {
  keys: string
  run: (e: KeyboardEvent) => void
  /** Plain keys are ignored while typing unless this is set. */
  allowInInput?: boolean
  enabled?: boolean
}
/** Window-level shortcuts. Combinations with Ctrl/Meta/Alt also work inside inputs. */
export function useShortcuts(bindings: ShortcutBinding[]) {
  const latest = React.useRef(bindings)
  React.useEffect(() => {
    latest.current = bindings
  })
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.repeat) return
      const pressed = shortcutFromEvent(e)
      if (!pressed) return
      const hit = latest.current.find((b) => b.enabled !== false && normalizeShortcut(b.keys) === pressed)
      if (!hit) return
      // AltGr reports Ctrl+Alt on Windows layouts such as Turkish Q; it types characters, so leave it alone.
      if (e.getModifierState?.("AltGraph")) return
      const plain = !e.ctrlKey && !e.metaKey && !e.altKey && !/^F\d+$/.test(e.key)
      if (plain && !hit.allowInInput && editable(e.target)) return
      e.preventDefault()
      hit.run(e)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
}

const macGlyph: Record<string, string> = { Meta: "⌘", Alt: "⌥", Shift: "⇧", Ctrl: "⌃" }
export function Shortcut({ keys, className }: { keys: string; className?: string }) {
  const mac = isMac()
  const parts = normalizeShortcut(keys, mac)
    .split("+")
    .map((p) => p || "+")
  return (
    <KbdGroup className={className}>
      {parts.map((p) => (
        <Kbd key={p}>{mac ? (macGlyph[p] ?? p) : p}</Kbd>
      ))}
    </KbdGroup>
  )
}

export interface ShortcutRecorderProps {
  value?: string
  onValueChange: (shortcut: string) => void
  /** Return a message to reject a combination, e.g. because it is taken. */
  validate?: (shortcut: string) => string | undefined
  label?: string
  className?: string
}
export function ShortcutRecorder({
  value,
  onValueChange,
  validate,
  label,
  className,
}: ShortcutRecorderProps) {
  const t = useT()
  const [recording, setRecording] = React.useState(false)
  const [error, setError] = React.useState<string>()
  return (
    <div data-slot="shortcut-recorder" className={cn("flex items-center gap-2", className)}>
      <Button
        variant="outline"
        aria-pressed={recording}
        aria-label={`${label ?? t("shortcut.record")}${value ? `: ${normalizeShortcut(value)}` : ""}`}
        className="min-w-32 justify-center"
        onClick={() => setRecording(true)}
        onBlur={() => setRecording(false)}
        onKeyDown={(e) => {
          if (!recording || e.key === "Tab") return
          e.preventDefault()
          e.stopPropagation()
          if (e.key === "Escape") return setRecording(false)
          const next = shortcutFromEvent(e.nativeEvent)
          if (!next) return
          const problem = validate?.(next)
          setError(problem)
          if (problem) return
          onValueChange(next)
          setRecording(false)
        }}
      >
        {recording ? t("shortcut.press") : value ? <Shortcut keys={value} /> : t("shortcut.record")}
      </Button>
      {error && (
        <span role="alert" className="text-destructive text-xs">
          {error}
        </span>
      )}
    </div>
  )
}
