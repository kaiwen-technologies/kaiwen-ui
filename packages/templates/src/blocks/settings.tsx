"use client"

import {
  Badge,
  Button,
  cn,
  Input,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Text,
  ToggleGroup,
  ToggleGroupItem,
  useOptionalTheme,
} from "@kaiwen-ui/web"
import { useLocale, useT } from "@kaiwen-ui/core"
import { ShortcutRecorder, SidebarItem } from "@kaiwen-ui/desktop"
import * as React from "react"
import { useText, type L } from "../text.ts"
import { SearchForm } from "./forms.tsx"

/** Label and help on the start side, one control on the other. Wraps on narrow screens. */
export function SettingsRow({
  label,
  description,
  htmlFor,
  children,
  className,
}: {
  label: React.ReactNode
  description?: React.ReactNode
  htmlFor?: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-h-11 flex-wrap items-center gap-x-6 gap-y-2 py-2.5", className)}>
      <div className="min-w-0 flex-1 basis-56">
        <label htmlFor={htmlFor} className="text-sm">
          {label}
        </label>
        {description && <p className="text-muted-foreground mt-0.5 text-xs text-pretty">{description}</p>}
      </div>
      {children && <div className="flex shrink-0 items-center gap-2">{children}</div>}
    </div>
  )
}
export function SettingsGroup({ title, children }: { title?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      {title && (
        <Text variant="subheading" as="h2" className="mb-1">
          {title}
        </Text>
      )}
      <div className="divide-separator divide-y border-y">{children}</div>
    </section>
  )
}
export function SettingsSection({
  title,
  description,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section>
      <Text variant="heading" as="h1">
        {title}
      </Text>
      {description && <p className="text-muted-foreground mt-1 text-sm text-pretty">{description}</p>}
      {children}
    </section>
  )
}

export type SettingValue = string | number | boolean
export type SettingSpec = { id: string; label: L; description?: L; keywords?: string } & (
  | { type: "switch"; value: boolean }
  | { type: "select"; value: string; options: { value: string; label: L | string }[] }
  | { type: "segments"; value: string; options: { value: string; label: L | string }[] }
  | { type: "text"; value: string; placeholder?: string; inputMode?: "url" | "numeric" }
  | { type: "slider"; value: number; min: number; max: number; step?: number; unit?: string }
  | { type: "shortcut"; value: string }
  | { type: "info"; value: string | L }
  | { type: "action"; action: L; destructive?: boolean; run?: () => void | Promise<unknown>; done?: L }
)
/** Renders any setting from its description, so pages, search results and starters share one implementation. */
export function SettingControl({
  spec,
  value,
  onValueChange,
  id,
}: {
  spec: SettingSpec
  value: SettingValue
  onValueChange: (v: SettingValue) => void
  id: string
}) {
  const x = useText()
  const [state, setState] = React.useState<"idle" | "busy" | "done">("idle")
  switch (spec.type) {
    case "switch":
      return <Switch id={id} checked={!!value} onCheckedChange={onValueChange} />
    case "select":
      return (
        <Select value={String(value)} onValueChange={onValueChange}>
          <SelectTrigger id={id} aria-label={x(spec.label)} className="min-w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {spec.options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {x(o.label)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    case "segments":
      return (
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          aria-label={x(spec.label)}
          value={String(value)}
          onValueChange={(v) => v && onValueChange(v)}
        >
          {spec.options.map((o) => (
            <ToggleGroupItem key={o.value} value={o.value}>
              {x(o.label)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )
    case "text":
      return (
        <Input
          id={id}
          value={String(value)}
          placeholder={spec.placeholder}
          inputMode={spec.inputMode}
          onChange={(e) => onValueChange(e.target.value)}
          className="w-56"
        />
      )
    case "slider":
      return (
        <>
          <Slider
            aria-label={x(spec.label)}
            value={[Number(value)]}
            min={spec.min}
            max={spec.max}
            step={spec.step ?? 1}
            onValueChange={([v]) => onValueChange(v!)}
            className="w-40"
          />
          <output className="w-14 text-end text-xs tabular-nums">
            {value}
            {spec.unit}
          </output>
        </>
      )
    case "shortcut":
      return (
        <ShortcutRecorder
          label={x(spec.label)}
          value={String(value)}
          onValueChange={(v) => onValueChange(v)}
        />
      )
    case "info":
      return <span className="text-muted-foreground text-sm">{x(spec.value)}</span>
    case "action":
      return (
        <>
          <span role="status" className="text-muted-foreground text-xs">
            {state === "done" && x(spec.done ?? ["Done", "Tamamlandı"])}
          </span>
          <Button
            size="sm"
            variant={spec.destructive ? "destructive" : "outline"}
            disabled={state === "busy"}
            onClick={() => {
              setState("busy")
              void Promise.resolve(spec.run?.()).then(
                () => setState("done"),
                () => setState("idle"),
              )
            }}
          >
            {x(spec.action)}
          </Button>
        </>
      )
  }
}
export function SettingsList({
  settings,
  values,
  onChange,
}: {
  settings: SettingSpec[]
  values: Record<string, SettingValue>
  onChange: (id: string, value: SettingValue) => void
}) {
  const x = useText()
  const base = React.useId()
  return settings.map((s) => {
    const id = `${base}-${s.id}`
    return (
      <SettingsRow
        key={s.id}
        htmlFor={s.type === "action" || s.type === "info" ? undefined : id}
        label={x(s.label)}
        description={s.description && x(s.description)}
      >
        <SettingControl
          id={id}
          spec={s}
          value={values[s.id] ?? ("value" in s && typeof s.value !== "object" ? s.value : "")}
          onValueChange={(v) => onChange(s.id, v)}
        />
      </SettingsRow>
    )
  })
}
export interface SettingsPageSpec {
  id: string
  title: L
  description?: L
  icon?: React.ReactNode
  group?: L
  groups?: { title?: L; settings: SettingSpec[] }[]
  content?: React.ReactNode
}
/** Finds settings by label, description, keywords and page title in the active language. */
export function searchSettings(
  pages: SettingsPageSpec[],
  query: string,
  x: (l: L | string) => string,
  lower: (s: string) => string,
) {
  const words = lower(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return pages.flatMap((page) =>
    (page.groups ?? [])
      .flatMap((g) => g.settings)
      .filter((s) => {
        const hay = lower(
          [x(s.label), s.description && x(s.description), s.keywords, x(page.title)]
            .filter(Boolean)
            .join(" "),
        )
        return words.every((w) => hay.includes(w))
      })
      .map((setting) => ({ page, setting })),
  )
}
export function SettingsSearch({
  query,
  onQueryChange,
}: {
  query: string
  onQueryChange: (q: string) => void
}) {
  const x = useText()
  return (
    <SearchForm
      value={query}
      onValueChange={onQueryChange}
      placeholder={x(["Search settings", "Ayarlarda ara"])}
      className="mb-2"
    />
  )
}
export function SettingsNavigation({
  pages,
  value,
  onValueChange,
}: {
  pages: SettingsPageSpec[]
  value: string
  onValueChange: (id: string) => void
}) {
  const x = useText()
  const groups = [...new Set(pages.map((p) => p.group && x(p.group)))]
  return (
    <nav aria-label={x(["Settings", "Ayarlar"])}>
      {groups.map((g) => (
        <div key={g ?? ""} className="mb-3">
          {g && <div className="text-subtle-foreground px-2 py-1 text-xs font-medium">{g}</div>}
          {pages
            .filter((p) => (p.group && x(p.group)) === g)
            .map((p) => (
              <SidebarItem
                key={p.id}
                icon={p.icon}
                active={p.id === value}
                onClick={() => onValueChange(p.id)}
              >
                {x(p.title)}
              </SidebarItem>
            ))}
        </div>
      ))}
    </nav>
  )
}

/** Wired to ThemeProvider: changes apply immediately. */
export function ThemeSettings() {
  const t = useT()
  const x = useText()
  const theme = useOptionalTheme()
  if (!theme) return null
  const row = (label: string, value: string, options: [string, string][], set: (v: never) => void) => (
    <SettingsRow label={label}>
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        aria-label={label}
        value={value}
        onValueChange={(v) => v && set(v as never)}
      >
        {options.map(([id, text]) => (
          <ToggleGroupItem key={id} value={id}>
            {text}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </SettingsRow>
  )
  return (
    <SettingsGroup>
      {row(
        t("theme.label"),
        theme.mode,
        [
          ["light", t("theme.light")],
          ["dark", t("theme.dark")],
          ["system", t("theme.system")],
        ],
        theme.setMode,
      )}
      {row(
        t("density.label"),
        theme.density,
        [
          ["compact", t("density.compact")],
          ["comfortable", t("density.comfortable")],
          ["touch", t("density.touch")],
        ],
        theme.setDensity,
      )}
      {row(
        x(["Contrast", "Kontrast"]),
        theme.contrast,
        [
          ["normal", x(["Normal", "Normal"])],
          ["high", x(["High", "Yüksek"])],
          ["system", t("theme.system")],
        ],
        theme.setContrast,
      )}
      {row(
        x(["Motion", "Hareket"]),
        theme.motion,
        [
          ["full", x(["Full", "Tam"])],
          ["reduced", x(["Reduced", "Azaltılmış"])],
          ["none", x(["None", "Yok"])],
          ["system", t("theme.system")],
        ],
        theme.setMotion,
      )}
      <SettingsRow
        label={x(["Accent color", "Vurgu rengi"])}
        description={x(["Used for focus and links.", "Odak halkası ve bağlantılarda kullanılır."])}
      >
        {[undefined, "#7c5cc4", "#2f7d5b", "#b0562a"].map((accent) => (
          <button
            key={accent ?? "default"}
            type="button"
            aria-label={accent ?? x(["Default accent", "Varsayılan vurgu"])}
            aria-pressed={theme.theme.accent === accent}
            onClick={() => theme.setTheme({ ...theme.theme, accent })}
            style={{ background: accent ?? "var(--foreground)" }}
            className="ring-offset-background aria-pressed:ring-foreground focus-visible:ring-ring size-5 rounded-full outline-none focus-visible:ring-2 aria-pressed:ring-1 aria-pressed:ring-offset-2"
          />
        ))}
      </SettingsRow>
    </SettingsGroup>
  )
}
const nameOf = (locale: string) => {
  const n = new Intl.DisplayNames([locale], { type: "language" }).of(locale) ?? locale
  return n[0]!.toLocaleUpperCase(locale) + n.slice(1)
}
export function LanguageSettings() {
  const { t, locale, preference, locales, setLocale, date, number, currency } = useLocale()
  const x = useText()
  const now = React.useMemo(() => new Date(2026, 2, 14, 15, 30), [])
  return (
    <SettingsGroup>
      <SettingsRow label={t("locale.label")}>
        <Select value={preference} onValueChange={setLocale}>
          <SelectTrigger aria-label={t("locale.label")} className="min-w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="system">{t("theme.system")}</SelectItem>
            {locales.map((l) => (
              <SelectItem key={l} value={l} lang={l}>
                {nameOf(l)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsRow>
      <SettingsRow label={x(["Date and time", "Tarih ve saat"])}>
        <span className="text-muted-foreground">{date(now, { dateStyle: "long", timeStyle: "short" })}</span>
      </SettingsRow>
      <SettingsRow label={x(["Numbers", "Sayılar"])}>
        <span className="text-muted-foreground tabular-nums">
          {number(1234567.89)} · {currency(1299.5, locale === "tr" ? "TRY" : "USD")}
        </span>
      </SettingsRow>
    </SettingsGroup>
  )
}
export interface ShortcutSpec {
  id: string
  label: L
  keys: string
}
/** Rebinds commands and refuses combinations already in use. */
export function ShortcutSettings({
  shortcuts,
  onChange,
}: {
  shortcuts: ShortcutSpec[]
  onChange: (id: string, keys: string) => void
}) {
  const x = useText()
  const [query, setQuery] = React.useState("")
  const { lower } = useLocale()
  return (
    <>
      <SearchForm
        value={query}
        onValueChange={setQuery}
        placeholder={x(["Search commands", "Komutlarda ara"])}
        className="mt-4"
      />
      <SettingsGroup>
        {shortcuts
          .filter((s) => lower(x(s.label) + s.keys).includes(lower(query)))
          .map((s) => (
            <SettingsRow key={s.id} label={x(s.label)}>
              <ShortcutRecorder
                label={x(s.label)}
                value={s.keys}
                onValueChange={(k) => onChange(s.id, k)}
                validate={(k) => {
                  const taken = shortcuts.find((o) => o.id !== s.id && o.keys === k)
                  return (
                    taken &&
                    x([
                      `Already used by “${x(taken.label)}”.`,
                      `“${x(taken.label)}” tarafından kullanılıyor.`,
                    ])
                  )
                }}
              />
            </SettingsRow>
          ))}
      </SettingsGroup>
    </>
  )
}
export type PermissionState = "granted" | "denied" | "ask"
export function PermissionSettings({
  permissions,
  onChange,
}: {
  permissions: { id: string; label: L; description: L; state: PermissionState }[]
  onChange: (id: string, state: PermissionState) => void
}) {
  const x = useText()
  const options: [PermissionState, L][] = [
    ["ask", ["Ask", "Sor"]],
    ["granted", ["Allow", "İzin ver"]],
    ["denied", ["Block", "Engelle"]],
  ]
  return (
    <SettingsGroup>
      {permissions.map((p) => (
        <SettingsRow key={p.id} label={x(p.label)} description={x(p.description)}>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            aria-label={x(p.label)}
            value={p.state}
            onValueChange={(v) => v && onChange(p.id, v as PermissionState)}
          >
            {options.map(([id, l]) => (
              <ToggleGroupItem key={id} value={id}>
                {x(l)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </SettingsRow>
      ))}
    </SettingsGroup>
  )
}
export function NotificationSettings({
  channels,
  topics,
  value,
  onChange,
}: {
  channels: { id: string; label: L }[]
  topics: { id: string; label: L; description?: L }[]
  value: Record<string, boolean>
  onChange: (key: string, on: boolean) => void
}) {
  const x = useText()
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <td />
            {channels.map((c) => (
              <th
                key={c.id}
                scope="col"
                className="text-muted-foreground w-20 py-2 text-center text-xs font-medium"
              >
                {x(c.label)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {topics.map((topic) => (
            <tr key={topic.id} className="border-separator border-b">
              <th scope="row" className="py-2.5 text-start font-normal">
                {x(topic.label)}
                {topic.description && (
                  <span className="text-muted-foreground block text-xs">{x(topic.description)}</span>
                )}
              </th>
              {channels.map((c) => (
                <td key={c.id} className="text-center">
                  <Switch
                    aria-label={`${x(topic.label)}: ${x(c.label)}`}
                    checked={!!value[`${topic.id}.${c.id}`]}
                    onCheckedChange={(on) => onChange(`${topic.id}.${c.id}`, on)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
/** Generic list of connected things: sessions, providers, extensions, keys. */
export function ManagedItem({
  icon,
  title,
  description,
  badge,
  children,
}: {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <Item size="sm" className="px-0">
      {icon}
      <ItemContent>
        <ItemTitle>
          {title}
          {badge && <Badge variant="outline">{badge}</Badge>}
        </ItemTitle>
        {description && <ItemDescription>{description}</ItemDescription>}
      </ItemContent>
      <ItemActions>{children}</ItemActions>
    </Item>
  )
}
