import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  CopyButton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  IconButton,
  Input,
  NativeSelect,
  NativeSelectOption,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
  useTheme,
} from "@kaiwen/ui"
import { useHistory, useText, type L, type TextFn } from "@kaiwen/ui-core"
import { SidebarSection } from "@kaiwen/ui-desktop"
import {
  contrastReport,
  defaultTheme,
  densities,
  lightColors,
  parseColor,
  parseTheme,
  resolveTheme,
  serializeTheme,
  themeToCss,
  themeToNativeSource,
  themeToTypeScript,
  tailwindTheme,
  toHex,
  validateTheme,
  type ColorToken,
  type Density,
  type SizeToken,
  type ThemeConfig,
  type ThemeMode,
} from "@kaiwen/ui-tokens"
import { browserStorage } from "@kaiwen/ui/theme"
import {
  ChevronDownIcon,
  CopyPlusIcon,
  DownloadIcon,
  PlusIcon,
  Redo2Icon,
  RotateCcwIcon,
  Trash2Icon,
  Undo2Icon,
  UploadIcon,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"
import { PreviewFrame, ViewportToggle, type Viewport } from "./preview.tsx"
import { scenes } from "./scenes.tsx"

interface Entry {
  id: string
  config: ThemeConfig
}
interface Library {
  active: string
  themes: Entry[]
}
const key = "kaiwen-studio"
const defaults: Library = { active: "default", themes: [{ id: "default", config: defaultTheme }] }

/** Themes saved in this browser. Anything that no longer validates is dropped. */
function stored(): Library {
  try {
    const raw = JSON.parse(browserStorage.get(key) ?? "null") as Library | null
    const themes = (raw?.themes ?? []).filter(
      (t) => typeof t?.id === "string" && !validateTheme(t.config).some((i) => i.severity === "error"),
    )
    return themes.length
      ? { active: themes.some((t) => t.id === raw!.active) ? raw!.active : themes[0].id, themes }
      : defaults
  } catch {
    return defaults
  }
}
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null
/** Sets or clears one value. Empty groups disappear, so the exported theme holds only real changes. */
function assign(config: ThemeConfig, path: string[], value: unknown): ThemeConfig {
  const [head, ...rest] = path
  const copy: Record<string, unknown> = { ...config }
  const next = rest.length ? assign((copy[head] ?? {}) as ThemeConfig, rest, value) : value
  if (next === undefined || (isRecord(next) && !Object.keys(next).length)) delete copy[head]
  else copy[head] = next
  return copy as unknown as ThemeConfig
}
const read = (config: ThemeConfig, path: string[]) =>
  path.reduce<unknown>((v, k) => (isRecord(v) ? v[k] : undefined), config)

interface Edit {
  config: ThemeConfig
  set: (path: string[], value: unknown, live?: boolean) => void
}
const EditContext = React.createContext<Edit>(null!)

function ResetButton({ path, name }: { path: string[]; name: string }) {
  const x = useText()
  const { config, set } = React.use(EditContext)
  return read(config, path) === undefined ? null : (
    <IconButton
      size="xs"
      label={x([`Reset ${name}`, `Sıfırla: ${name}`])}
      onClick={() => set(path, undefined)}
    >
      <RotateCcwIcon />
    </IconButton>
  )
}
function ColorField({ path, label, fallback }: { path: string[]; label: string; fallback: string }) {
  const x = useText()
  const { config, set } = React.use(EditContext)
  const value = (read(config, path) as string | undefined) ?? fallback
  const [text, setText] = React.useState(value)
  const [last, setLast] = React.useState(value)
  if (last !== value) {
    setLast(value)
    setText(value)
  }
  const picker = React.useRef<HTMLInputElement>(null)
  // React reports every movement as a change. The native event fires once, when the picker closes.
  React.useEffect(() => {
    const el = picker.current!
    const done = () => set(path, el.value)
    el.addEventListener("change", done)
    return () => el.removeEventListener("change", done)
  })
  const invalid = !parseColor(text)
  return (
    <div className="flex items-center gap-1.5 px-2 py-0.5">
      <input
        ref={picker}
        type="color"
        aria-label={x([`Pick ${label}`, `Seç: ${label}`])}
        value={toHex(value).slice(0, 7)}
        onInput={(e) => set(path, e.currentTarget.value, true)}
        onChange={() => {}}
        className="focus-visible:ring-ring size-5 shrink-0 cursor-pointer rounded-sm border bg-transparent p-0 outline-none focus-visible:ring-2 [&::-webkit-color-swatch]:rounded-sm [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
      />
      <span className="min-w-0 flex-1 truncate text-xs" title={label}>
        {label}
      </span>
      <Input
        aria-label={x([`${label} value`, `${label} değeri`])}
        aria-invalid={invalid}
        spellCheck={false}
        className="h-6 w-24 px-1.5 font-mono text-xs"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => (invalid ? setText(value) : text !== value && set(path, text))}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
      <span className="w-6 shrink-0">
        <ResetButton path={path} name={label} />
      </span>
    </div>
  )
}
function Range({
  path,
  label,
  fallback,
  min,
  max,
  step,
  unit = "",
}: {
  path: string[]
  label: string
  fallback: number
  min: number
  max: number
  step: number
  unit?: string
}) {
  const { config, set } = React.use(EditContext)
  const value = (read(config, path) as number | undefined) ?? fallback
  return (
    <div className="px-2 py-1.5">
      <div className="flex h-6 items-center gap-1 text-xs">
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="tabular-nums">
          {value}
          {unit}
        </span>
        <span className="w-6">
          <ResetButton path={path} name={label} />
        </span>
      </div>
      <Slider
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => set(path, v, true)}
        onValueCommit={([v]) => set(path, v)}
      />
    </div>
  )
}
function TextField({ path, label, placeholder }: { path: string[]; label: string; placeholder: string }) {
  const { config, set } = React.use(EditContext)
  const id = React.useId()
  const value = (read(config, path) as string | undefined) ?? ""
  return (
    <Field className="gap-1 px-2 py-1.5">
      <FieldLabel htmlFor={id} className="text-xs font-normal">
        {label}
      </FieldLabel>
      <Input
        key={value}
        id={id}
        className="h-7 font-mono text-xs"
        defaultValue={value}
        placeholder={placeholder}
        onBlur={(e) => {
          const v = e.target.value.trim()
          if (v !== value) set(path, v || undefined)
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
    </Field>
  )
}
const colorGroups: [L, RegExp][] = [
  [
    ["Surfaces", "Yüzeyler"],
    /^(background|surface.*|toolbar|panel|overlay|card|popover|muted|accent|secondary)$/,
  ],
  [["Text", "Metin"], /foreground$/],
  [["Actions and status", "Eylem ve durum"], /^(primary|brand|destructive|success|warning|info)$/],
  [["Borders and focus", "Kenarlık ve odak"], /^(border.*|input|ring|separator.*)$/],
  [["Other", "Diğer"], /./],
]
const colorTokens = Object.keys(lightColors) as ColorToken[]
const groupedColors = colorGroups.map(([title, match], at) => ({
  title,
  tokens: colorTokens.filter((t) => match.test(t) && !colorGroups.slice(0, at).some(([, m]) => m.test(t))),
}))

function Controls({ mode }: { mode: ThemeMode }) {
  const x = useText()
  const { config, set } = React.use(EditContext)
  const base = resolveTheme({ ...config, colors: { ...config.colors, [mode]: {} } }, { mode })
  const density = config.density ?? "comfortable"
  return (
    <>
      <SidebarSection title={x(["Accent", "Vurgu"])}>
        <ColorField
          path={["accent"]}
          label={x(["Accent color", "Vurgu rengi"])}
          fallback={base.colors.brand}
        />
      </SidebarSection>
      {groupedColors.map((g) => (
        <SidebarSection
          key={g.title[0]}
          title={`${x(g.title)}, ${mode === "dark" ? x(["dark", "koyu"]) : x(["light", "açık"])}`}
          defaultOpen={false}
        >
          {g.tokens.map((t) => (
            <ColorField key={mode + t} path={["colors", mode, t]} label={t} fallback={base.colors[t]} />
          ))}
        </SidebarSection>
      ))}
      <SidebarSection title={x(["Typography", "Tipografi"])} defaultOpen={false}>
        <TextField
          path={["typography", "sans"]}
          label={x(["Interface font", "Arayüz yazı tipi"])}
          placeholder="Inter, system-ui, sans-serif"
        />
        <TextField
          path={["typography", "mono"]}
          label={x(["Code font", "Kod yazı tipi"])}
          placeholder="ui-monospace, monospace"
        />
        <Range
          path={["typography", "scale"]}
          label={x(["Size", "Boyut"])}
          fallback={1}
          min={0.75}
          max={2}
          step={0.05}
          unit="×"
        />
        <Range
          path={["typography", "weight"]}
          label={x(["Weight", "Kalınlık"])}
          fallback={400}
          min={100}
          max={700}
          step={50}
        />
        <Range
          path={["typography", "lineHeight"]}
          label={x(["Line height", "Satır yüksekliği"])}
          fallback={1.4}
          min={1}
          max={2.5}
          step={0.05}
        />
      </SidebarSection>
      <SidebarSection title={x(["Icons", "Simgeler"])} defaultOpen={false}>
        <Range
          path={["icon", "scale"]}
          label={x(["Size", "Boyut"])}
          fallback={1}
          min={0.75}
          max={2}
          step={0.05}
          unit="×"
        />
        <Range
          path={["icon", "stroke"]}
          label={x(["Stroke", "Çizgi"])}
          fallback={1.6}
          min={0.75}
          max={3}
          step={0.05}
        />
      </SidebarSection>
      <SidebarSection title={x(["Shape and space", "Biçim ve boşluk"])} defaultOpen={false}>
        <Range
          path={["radiusScale"]}
          label={x(["Corner radius", "Köşe yuvarlaklığı"])}
          fallback={1}
          min={0}
          max={4}
          step={0.1}
          unit="×"
        />
        <Range
          path={["spacingScale"]}
          label={x(["Spacing", "Boşluk"])}
          fallback={1}
          min={0.5}
          max={2}
          step={0.05}
          unit="×"
        />
        <Field orientation="horizontal" className="px-2 py-1.5">
          <FieldLabel htmlFor="shadows" className="flex-1 text-xs font-normal">
            {x(["Shadows on floating elements", "Yüzen öğelerde gölge"])}
          </FieldLabel>
          <Switch
            id="shadows"
            size="sm"
            checked={config.shadows !== false}
            onCheckedChange={(on) => set(["shadows"], on ? undefined : false)}
          />
        </Field>
      </SidebarSection>
      <SidebarSection title={x(["Density and sizes", "Yoğunluk ve boyutlar"])} defaultOpen={false}>
        <div className="flex items-center gap-1 px-2 py-1.5">
          <NativeSelect
            size="sm"
            aria-label={x(["Default density", "Varsayılan yoğunluk"])}
            className="w-full"
            value={density}
            onChange={(e) => set(["density"], e.target.value)}
          >
            {Object.keys(densities).map((d) => (
              <NativeSelectOption key={d} value={d}>
                {x(densityLabels[d as Density])}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <ResetButton path={["density"]} name={x(["density", "yoğunluk"])} />
        </div>
        {(Object.keys(densities.compact) as SizeToken[]).map((s) => (
          <Range
            key={s}
            path={["sizes", s]}
            label={s}
            fallback={densities[density][s]}
            min={4}
            max={80}
            step={1}
            unit="px"
          />
        ))}
      </SidebarSection>
      <SidebarSection title={x(["Motion", "Hareket"])} defaultOpen={false}>
        <Range
          path={["motion", "scale"]}
          label={x(["Duration", "Süre"])}
          fallback={1}
          min={0}
          max={3}
          step={0.1}
          unit="×"
        />
        <TextField
          path={["motion", "easing"]}
          label={x(["Easing", "Yumuşatma"])}
          placeholder="cubic-bezier(0.22, 1, 0.36, 1)"
        />
      </SidebarSection>
    </>
  )
}
const densityLabels: Record<Density, L> = {
  compact: ["Compact", "Sıkışık"],
  comfortable: ["Comfortable", "Rahat"],
  touch: ["Touch", "Dokunmatik"],
}

type Format = "json" | "css" | "tailwind" | "native" | "ts"
const formats: Record<
  Format,
  { label: string; file: string; type: string; make: (c: ThemeConfig) => string }
> = {
  json: { label: "JSON", file: "theme.json", type: "application/json", make: serializeTheme },
  css: { label: "CSS", file: "theme.css", type: "text/css", make: (c) => themeToCss(c) },
  tailwind: {
    label: "Tailwind",
    file: "tailwind-theme.css",
    type: "text/css",
    make: (c) => `${themeToCss(c)}\n${tailwindTheme(colorTokens)}`,
  },
  native: { label: "React Native", file: "native-theme.ts", type: "text/plain", make: themeToNativeSource },
  ts: { label: "TypeScript", file: "theme.ts", type: "text/plain", make: themeToTypeScript },
}
function save(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = Object.assign(document.createElement("a"), { href: url, download: name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function ExportPanel({ config }: { config: ThemeConfig }) {
  const x = useText()
  const [format, setFormat] = React.useState<Format>("json")
  const f = formats[format]
  const code = f.make(config)
  return (
    <div className="grid gap-2 p-3">
      <NativeSelect
        size="sm"
        aria-label={x(["Format", "Biçim"])}
        value={format}
        onChange={(e) => setFormat(e.target.value as Format)}
      >
        {(Object.keys(formats) as Format[]).map((k) => (
          <NativeSelectOption key={k} value={k}>
            {formats[k].label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <Textarea
        readOnly
        aria-label={x(["Exported theme", "Dışa aktarılan tema"])}
        dir="ltr"
        value={code}
        spellCheck={false}
        className="h-96 resize-none font-mono text-xs"
      />
      <div className="flex gap-2">
        <Button size="sm" onClick={() => save(f.file, code, f.type)}>
          <DownloadIcon />
          {x(["Download", "İndir"])}
        </Button>
        <CopyButton value={code} />
      </div>
    </div>
  )
}
/** Every value two resolved themes disagree on. */
function differences(a: ThemeConfig, b: ThemeConfig, mode: ThemeMode) {
  const flat = (v: unknown, at = ""): [string, string][] =>
    isRecord(v) ? Object.entries(v).flatMap(([k, c]) => flat(c, at ? `${at}.${k}` : k)) : [[at, String(v)]]
  const other = new Map(flat(resolveTheme(b, { mode })))
  return flat(resolveTheme(a, { mode }))
    .filter(([k, v]) => k !== "name" && other.get(k) !== v)
    .map(([k, v]) => ({ key: k, a: v, b: other.get(k) ?? "" }))
}
function ComparePanel({
  entry,
  library,
  mode,
  other,
  setOther,
}: {
  entry: Entry
  library: Library
  mode: ThemeMode
  other: string
  setOther: (id: string) => void
}) {
  const x = useText()
  const target =
    other === "base" ? defaultTheme : (library.themes.find((t) => t.id === other)?.config ?? defaultTheme)
  const rows = differences(entry.config, target, mode)
  const swatch = (v: string) =>
    parseColor(v) && <span className="size-3 shrink-0 rounded-xs border" style={{ background: v }} />
  return (
    <div className="grid gap-2 p-3">
      <NativeSelect
        size="sm"
        aria-label={x(["Compare with", "Karşılaştır"])}
        value={other}
        onChange={(e) => setOther(e.target.value)}
      >
        <NativeSelectOption value="base">{x(["Kaiwen default", "Kaiwen varsayılanı"])}</NativeSelectOption>
        {library.themes
          .filter((t) => t.id !== entry.id)
          .map((t) => (
            <NativeSelectOption key={t.id} value={t.id}>
              {t.config.name}
            </NativeSelectOption>
          ))}
      </NativeSelect>
      <p className="text-muted-foreground text-xs">
        {rows.length
          ? x([`${rows.length} values differ`, `${rows.length} değer farklı`])
          : x(["No differences", "Fark yok"])}
      </p>
      <ul className="divide-y text-xs">
        {rows.map((r) => (
          <li key={r.key} className="py-1.5">
            <span className="block font-mono">{r.key}</span>
            <span className="text-muted-foreground mt-0.5 flex min-w-0 items-center gap-1.5 font-mono">
              {swatch(r.b)}
              <span className="truncate">{r.b}</span>
              <span aria-label={x(["becomes", "yerine"])}>→</span>
              {swatch(r.a)}
              <span className="text-foreground truncate">{r.a}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
function CheckPanel({ config, mode }: { config: ThemeConfig; mode: ThemeMode }) {
  const x = useText()
  const issues = validateTheme(config)
  const rows = contrastReport(resolveTheme(config, { mode }))
  return (
    <div className="p-3 text-xs">
      {issues.length ? (
        <ul className="mb-4 grid gap-2">
          {issues.map((i) => (
            <li key={i.path + i.message} className="flex items-start gap-2">
              <Badge variant={i.severity === "error" ? "destructive" : "secondary"}>
                {i.severity === "error" ? x(["Error", "Hata"]) : x(["Warning", "Uyarı"])}
              </Badge>
              <span className="min-w-0">
                <span className="block font-mono break-words">{i.path}</span>
                {i.message}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mb-4">{x(["No problems found.", "Sorun bulunmadı."])}</p>
      )}
      <h3 className="mb-1 font-medium">{x(["Contrast", "Kontrast"])}</h3>
      <ul className="divide-y">
        {rows.map((r) => (
          <li key={r.foreground + r.background} className="flex items-center gap-2 py-1.5">
            <span
              className="flex size-5 shrink-0 items-center justify-center rounded-sm border text-2xs"
              style={{
                background: toHex(resolveTheme(config, { mode }).colors[r.background]),
                color: toHex(resolveTheme(config, { mode }).colors[r.foreground]),
              }}
            >
              A
            </span>
            <span className="min-w-0 flex-1 truncate font-mono">{r.foreground}</span>
            <span className={r.passes ? "tabular-nums" : "text-destructive font-medium tabular-nums"}>
              {r.ratio.toFixed(1)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
function NameDialog({
  request,
  onClose,
}: {
  request?: { title: string; value: string; submit: (name: string) => void }
  onClose: () => void
}) {
  const x = useText()
  return (
    <Dialog open={!!request} onOpenChange={(o) => !o && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const name = String(new FormData(e.currentTarget).get("name")).trim()
            if (name) {
              request!.submit(name)
              onClose()
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>{request?.title}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="theme-name">{x(["Name", "Ad"])}</FieldLabel>
            <Input id="theme-name" name="name" required maxLength={60} defaultValue={request?.value} />
          </Field>
          <DialogFooter>
            <Button type="submit">{x(["Save", "Kaydet"])}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
function ImportDialog({
  open,
  onOpenChange,
  onImport,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onImport: (c: ThemeConfig) => void
}) {
  const x = useText()
  const [text, setText] = React.useState("")
  const [error, setError] = React.useState<string>()
  const file = React.useRef<HTMLInputElement>(null)
  const run = () => {
    const { theme, issues } = parseTheme(text)
    if (!theme) {
      setError(
        issues
          .filter((i) => i.severity === "error")
          .slice(0, 3)
          .map((i) => `${i.path} ${i.message}`.trim())
          .join(" "),
      )
      return
    }
    onImport(theme)
    setText("")
    setError(undefined)
    onOpenChange(false)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{x(["Import a theme", "Tema içe aktar"])}</DialogTitle>
          <DialogDescription>
            {x(["Paste the JSON or choose a file.", "JSON'u yapıştırın ya da dosya seçin."])}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          aria-label={x(["Theme JSON", "Tema JSON'u"])}
          dir="ltr"
          spellCheck={false}
          className="h-56 font-mono text-xs"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setError(undefined)
          }}
        />
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label={x(["Theme file", "Tema dosyası"])}
          tabIndex={-1}
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (f) setText(await f.text())
          }}
        />
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => file.current?.click()}>
            {x(["Choose file", "Dosya seç"])}
          </Button>
          <Button disabled={!text.trim()} onClick={run}>
            {x(["Import", "İçe aktar"])}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
const unique = (library: Library, name: string) => {
  let n = 1
  let next = name
  while (library.themes.some((t) => t.config.name === next)) next = `${name} ${++n}`
  return next
}
const presets = (x: TextFn): { name: string; config: Partial<ThemeConfig> }[] => [
  { name: x(["Kaiwen default", "Kaiwen varsayılanı"]), config: {} },
  {
    name: x(["Dense tool", "Yoğun araç"]),
    config: { density: "compact", radiusScale: 0.6, typography: { scale: 0.95 } },
  },
  {
    name: x(["Reader", "Okuyucu"]),
    config: {
      typography: { sans: 'Georgia, "Times New Roman", serif', scale: 1.1, lineHeight: 1.6 },
      accent: "#8a4b2a",
    },
  },
]

export function Studio() {
  const x = useText()
  const page = useTheme()
  const history = useHistory<Library>(React.useMemo(stored, []))
  const [draft, setDraft] = React.useState<ThemeConfig>()
  const [mode, setMode] = React.useState<ThemeMode>(page.resolvedMode)
  const [both, setBoth] = React.useState(false)
  const [viewport, setViewport] = React.useState<Viewport>("desktop")
  const [sceneId, setScene] = React.useState("forms")
  const [other, setOther] = React.useState("base")
  const [naming, setNaming] = React.useState<React.ComponentProps<typeof NameDialog>["request"]>()
  const [importing, setImporting] = React.useState(false)
  const library = history.value
  const entry = library.themes.find((t) => t.id === library.active) ?? library.themes[0]
  const config = draft ?? entry.config
  const { set: commit } = history
  React.useEffect(() => browserStorage.set(key, JSON.stringify(library)), [library])
  const replace = (next: ThemeConfig) =>
    commit((l) => ({ ...l, themes: l.themes.map((t) => (t.id === entry.id ? { ...t, config: next } : t)) }))
  const add = (next: ThemeConfig) => {
    const id = crypto.randomUUID()
    commit((l) => ({
      active: id,
      themes: [...l.themes, { id, config: { ...next, name: unique(l, next.name) } }],
    }))
  }
  const edit: Edit = {
    config,
    set: (path, value, live) => {
      const next = assign(draft ?? entry.config, path, value)
      if (live) setDraft(next)
      else {
        setDraft(undefined)
        replace(next)
      }
    },
  }
  const remove = () => {
    commit((l) => {
      const themes = l.themes.filter((t) => t.id !== entry.id)
      return { active: themes[0].id, themes }
    })
    toast(x(["Theme deleted", "Tema silindi"]), {
      action: { label: x(["Undo", "Geri al"]), onClick: history.undo },
    })
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (
      !(e.ctrlKey || e.metaKey) ||
      (e.target as HTMLElement).matches("input:not([type=color]):not([type=range]), textarea")
    )
      return
    const k = e.key.toLowerCase()
    if (k === "z") {
      e.preventDefault()
      if (e.shiftKey) history.redo()
      else history.undo()
    } else if (k === "y") {
      e.preventDefault()
      history.redo()
    }
  }
  const scene = scenes.find((s) => s.id === sceneId)!
  const frame = (m: ThemeMode) => (
    <PreviewFrame
      key={scene.id + m}
      src={scene.src}
      native={!!scene.screen}
      title={`${x(scene.title)}, ${m}`}
      viewport={scene.screen ? "mobile" : viewport}
      minWidth={960}
      contain
      theme={config}
      mode={m}
      density={config.density ?? (scene.screen ? "touch" : "comfortable")}
      className="min-w-0 flex-1"
    />
  )
  const problems = validateTheme(config).length
  return (
    <EditContext value={edit}>
      {/* Undo and redo work anywhere in the studio. */}
      <div role="presentation" className="flex h-full flex-col" onKeyDown={onKeyDown}>
        <h1 className="sr-only">{x(["Theme Studio", "Tema Stüdyosu"])}</h1>
        <div
          role="toolbar"
          aria-label={x(["Studio", "Stüdyo"])}
          className="bg-toolbar flex min-h-10 shrink-0 flex-wrap items-center gap-1.5 border-b px-2 py-1"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="max-w-52">
                <span className="truncate">{entry.config.name}</span>
                <ChevronDownIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              {library.themes.map((t) => (
                <DropdownMenuItem
                  key={t.id}
                  onSelect={() => commit((l) => ({ ...l, active: t.id }))}
                  className={t.id === entry.id ? "font-medium" : ""}
                >
                  {t.config.name}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              {presets(x).map((p) => (
                <DropdownMenuItem
                  key={p.name}
                  onSelect={() => add({ ...defaultTheme, ...p.config, name: p.name })}
                >
                  <PlusIcon />
                  {x([`New from ${p.name}`, `Yeni: ${p.name}`])}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem
                onSelect={() =>
                  add({
                    ...entry.config,
                    name: x([`${entry.config.name} copy`, `${entry.config.name} kopyası`]),
                  })
                }
              >
                <CopyPlusIcon />
                {x(["Duplicate", "Çoğalt"])}
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  setNaming({
                    title: x(["Rename theme", "Temayı yeniden adlandır"]),
                    value: entry.config.name,
                    submit: (name) => replace({ ...entry.config, name }),
                  })
                }
              >
                {x(["Rename", "Yeniden adlandır"])}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => replace({ ...defaultTheme, name: entry.config.name })}>
                <RotateCcwIcon />
                {x(["Reset all values", "Tüm değerleri sıfırla"])}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" disabled={library.themes.length < 2} onSelect={remove}>
                <Trash2Icon />
                {x(["Delete theme", "Temayı sil"])}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <IconButton
            label={x(["Undo", "Geri al"])}
            shortcut="mod+z"
            disabled={!history.canUndo}
            onClick={history.undo}
          >
            <Undo2Icon className="rtl:-scale-x-100" />
          </IconButton>
          <IconButton label={x(["Redo", "Yinele"])} disabled={!history.canRedo} onClick={history.redo}>
            <Redo2Icon className="rtl:-scale-x-100" />
          </IconButton>
          <NativeSelect
            size="sm"
            aria-label={x(["Preview", "Önizleme"])}
            value={sceneId}
            onChange={(e) => setScene(e.target.value)}
          >
            {scenes.map((s) => (
              <NativeSelectOption key={s.id} value={s.id}>
                {x(s.title)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            value={both ? "both" : mode}
            onValueChange={(v) => {
              if (!v) return
              setBoth(v === "both")
              if (v !== "both") setMode(v as ThemeMode)
            }}
            aria-label={x(["Theme mode", "Tema modu"])}
          >
            <ToggleGroupItem value="light">{x(["Light", "Açık"])}</ToggleGroupItem>
            <ToggleGroupItem value="dark">{x(["Dark", "Koyu"])}</ToggleGroupItem>
            <ToggleGroupItem value="both">{x(["Both", "İkisi"])}</ToggleGroupItem>
          </ToggleGroup>
          {!scene.screen && <ViewportToggle value={viewport} onValueChange={setViewport} />}
          <Button size="sm" variant="ghost" className="ms-auto" onClick={() => setImporting(true)}>
            <UploadIcon />
            {x(["Import", "İçe aktar"])}
          </Button>
          <Button size="sm" variant="outline" onClick={() => page.setTheme(config)}>
            {x(["Use on this site", "Bu sitede kullan"])}
          </Button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
          <div
            role="region"
            aria-label={x(["Theme values", "Tema değerleri"])}
            tabIndex={0}
            className="bg-sidebar order-2 w-full shrink-0 overflow-y-auto border-e px-1 pb-6 outline-none lg:order-none lg:w-72"
          >
            <Controls mode={mode} />
          </div>
          <div className="flex h-[32rem] min-w-0 shrink-0 lg:h-auto lg:flex-1 lg:shrink">
            {both ? (
              <>
                {frame("light")}
                <div className="border-s" />
                {frame("dark")}
              </>
            ) : (
              frame(mode)
            )}
          </div>
          <Tabs defaultValue="check" className="order-3 w-full shrink-0 gap-0 border-s lg:w-72 lg:min-h-0">
            <TabsList variant="line" className="h-[calc(var(--k-control-sm)+0.75rem)] w-full border-b">
              <TabsTrigger value="check">
                {x(["Check", "Denetim"])}
                {problems > 0 && <span className="tabular-nums">{problems}</span>}
              </TabsTrigger>
              <TabsTrigger value="compare">{x(["Compare", "Karşılaştır"])}</TabsTrigger>
              <TabsTrigger value="export">{x(["Export", "Dışa aktar"])}</TabsTrigger>
            </TabsList>
            <TabsContent value="check" className="m-0 min-h-0 overflow-y-auto">
              <CheckPanel config={config} mode={mode} />
            </TabsContent>
            <TabsContent value="compare" className="m-0 min-h-0 overflow-y-auto">
              <ComparePanel
                entry={{ ...entry, config }}
                library={library}
                mode={mode}
                other={other}
                setOther={setOther}
              />
            </TabsContent>
            <TabsContent value="export" className="m-0 min-h-0 overflow-y-auto">
              <ExportPanel config={config} />
            </TabsContent>
          </Tabs>
        </div>
        <NameDialog request={naming} onClose={() => setNaming(undefined)} />
        <ImportDialog
          open={importing}
          onOpenChange={setImporting}
          onImport={(c) => {
            add(c)
            toast.success(x(["Theme imported", "Tema içe aktarıldı"]))
          }}
        />
      </div>
    </EditContext>
  )
}
