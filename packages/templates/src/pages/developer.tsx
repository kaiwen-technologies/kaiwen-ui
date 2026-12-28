"use client"

import {
  Badge,
  Button,
  cn,
  IconButton,
  Input,
  NativeSelect,
  NativeSelectOption,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
} from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import {
  FileTree,
  PanelHeader,
  PanelTabs,
  SidebarItem,
  SidebarSection,
  StatusBarItem,
  useWorkspaceTabs,
} from "@kaiwen-ui/desktop"
import {
  CheckIcon,
  DatabaseIcon,
  GitBranchIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SendIcon,
  TableIcon,
} from "lucide-react"
import * as React from "react"
import { CodeSnippet } from "../blocks/code.tsx"
import { ChartPanel, EmptyStatePanel, FilterToolbar, StatisticsRow } from "../blocks/data.tsx"
import { DiagnosticsPanel } from "../blocks/system.tsx"
import {
  DashboardLayout,
  DocumentationLayout,
  EditorWorkspace,
  InspectorWorkspace,
  SingleSidebarLayout,
  TerminalWorkspace,
} from "../layouts.tsx"
import { NOW, series, wait } from "../data.ts"
import { useText, type L } from "../text.ts"

const sources: Record<string, string> = {
  "recorder.ts":
    "export async function record(stream: MediaStream) {\n  const recorder = new MediaRecorder(stream)\n  const chunks: Blob[] = []\n  recorder.ondataavailable = (e) => chunks.push(e.data)\n  recorder.start()\n  return { stop: () => finish(recorder, chunks) }\n}\n",
  "format.ts":
    "export const duration = (seconds: number) =>\n  new Date(seconds * 1000).toISOString().slice(14, 19)\n",
  "package.json":
    '{\n  "name": "example-app",\n  "private": true,\n  "scripts": { "dev": "vite", "test": "vitest" }\n}\n',
}
const tree = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "recorder.ts", name: "recorder.ts" },
      { id: "format.ts", name: "format.ts" },
    ],
  },
  { id: "package.json", name: "package.json" },
]

/** Text area with line numbers. Swap in CodeMirror or Monaco when you need language features. */
export function CodeArea({
  value,
  onValueChange,
  label,
  className,
}: {
  value: string
  onValueChange?: (v: string) => void
  label: string
  className?: string
}) {
  const gutter = React.useRef<HTMLPreElement>(null)
  return (
    <div dir="ltr" className={cn("flex h-full min-h-0 font-mono text-xs leading-5", className)}>
      <pre
        ref={gutter}
        aria-hidden
        className="text-subtle-foreground w-10 shrink-0 overflow-hidden py-3 pe-2 text-end select-none"
      >
        {value
          .split("\n")
          .map((_, i) => i + 1)
          .join("\n")}
      </pre>
      <textarea
        aria-label={label}
        spellCheck={false}
        readOnly={!onValueChange}
        wrap="off"
        value={value}
        onScroll={(e) => {
          if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop
        }}
        onChange={(e) => onValueChange?.(e.target.value)}
        className="focus-visible:ring-ring min-w-0 flex-1 resize-none bg-transparent py-3 outline-none focus-visible:ring-1 focus-visible:ring-inset"
      />
    </div>
  )
}
type Command = (args: string[]) => string
/** Line-based terminal over a fixed set of commands. It never reaches a real shell. */
export function TerminalView({
  commands,
  greeting,
  className,
}: {
  commands: Record<string, Command>
  greeting?: string
  className?: string
}) {
  const x = useText()
  const [lines, setLines] = React.useState<{ input?: string; output: string }[]>(
    greeting ? [{ output: greeting }] : [],
  )
  const [value, setValue] = React.useState("")
  const [past, setPast] = React.useState<string[]>([])
  const [at, setAt] = React.useState(-1)
  const end = React.useRef<HTMLFormElement>(null)
  React.useEffect(() => {
    if (lines.length > 1) end.current?.scrollIntoView({ block: "nearest" })
  }, [lines])
  const run = (input: string) => {
    const [name = "", ...args] = input.trim().split(/\s+/)
    if (name === "clear") setLines([])
    else
      setLines([
        ...lines,
        {
          input,
          output: !name
            ? ""
            : Object.hasOwn(commands, name)
              ? commands[name](args)
              : x([`${name}: command not found. Try help.`, `${name}: komut bulunamadı. help yazın.`]),
        },
      ])
    if (name) setPast([input, ...past])
    setValue("")
    setAt(-1)
  }
  const step = (n: number) => {
    const i = Math.max(-1, Math.min(past.length - 1, at + n))
    setAt(i)
    setValue(past[i] ?? "")
  }
  return (
    <div dir="ltr" className={cn("h-full overflow-auto p-3 font-mono text-xs leading-5", className)}>
      <div role="log" aria-label={x(["Terminal output", "Terminal çıktısı"])}>
        {lines.map((l, i) => (
          <div key={i}>
            {l.input !== undefined && (
              <div>
                <span className="text-success">$ </span>
                {l.input}
              </div>
            )}
            {l.output && <pre className="text-muted-foreground whitespace-pre-wrap">{l.output}</pre>}
          </div>
        ))}
      </div>
      <form
        ref={end}
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault()
          run(value)
        }}
      >
        <span aria-hidden className="text-success">
          $
        </span>
        <input
          aria-label={x(["Command", "Komut"])}
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault()
              step(e.key === "ArrowUp" ? 1 : -1)
            }
          }}
          className="focus-visible:border-ring flex-1 border-b border-transparent bg-transparent outline-none"
        />
      </form>
    </div>
  )
}
const demoCommands: Record<string, Command> = {
  help: () => "help  ls  cat <file>  echo <text>  git status  clear",
  ls: () => Object.keys(sources).join("  "),
  cat: ([f]) => (f && sources[f]) ?? `cat: ${f ?? ""}: no such file`,
  echo: (a) => a.join(" "),
  git: ([s]) =>
    s === "status"
      ? "On branch main\nChanges not staged for commit:\n  modified: src/recorder.ts"
      : "usage: git status",
}

function useCode() {
  const [files, setFiles] = React.useState(sources)
  const [dirty, setDirty] = React.useState<string[]>([])
  const tabs = useWorkspaceTabs([
    { id: "recorder.ts", title: "recorder.ts" },
    { id: "package.json", title: "package.json" },
  ])
  return {
    files,
    dirty,
    tabs,
    edit: (id: string, v: string) => {
      setFiles({ ...files, [id]: v })
      if (!dirty.includes(id)) setDirty([...dirty, id])
    },
    save: () => setDirty(dirty.filter((d) => d !== tabs.value)),
  }
}
export function DeveloperWorkspacePage({ bottom = true }: { bottom?: boolean }) {
  const x = useText()
  const c = useCode()
  const [panel, setPanel] = React.useState("terminal")
  const id = c.tabs.value
  return (
    <EditorWorkspace
      title="example-app"
      open={{ bottom }}
      onKeyDown={(e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "s") {
          e.preventDefault()
          c.save()
        }
      }}
      primary={
        <>
          <PanelHeader title={x(["Explorer", "Gezgin"])} />
          <FileTree
            label={x(["Files", "Dosyalar"])}
            nodes={tree}
            defaultExpanded={["src"]}
            selected={id}
            onSelect={({ id: f }) => f in sources && c.tabs.open({ id: f, title: f })}
          />
        </>
      }
      tabs={{
        tabs: c.tabs.tabs.map((t) => ({ ...t, dirty: c.dirty.includes(t.id) })),
        value: id,
        onValueChange: c.tabs.setValue,
        onClose: c.tabs.close,
        onReorder: c.tabs.setTabs,
        panelId: "code-panel",
      }}
      bottom={
        <PanelTabs
          value={panel}
          onValueChange={setPanel}
          tabs={[
            { id: "terminal", label: "Terminal" },
            { id: "problems", label: x(["Problems", "Sorunlar"]) },
          ]}
        >
          {panel === "terminal" ? (
            <TerminalView
              commands={demoCommands}
              greeting={x(["Demo terminal. Type help.", "Demo terminal. help yazın."])}
            />
          ) : (
            <p className="text-muted-foreground p-3 text-sm">
              {x(["No problems found", "Sorun bulunamadı"])}
            </p>
          )}
        </PanelTabs>
      }
      statusBar={
        <>
          <StatusBarItem icon={<GitBranchIcon />}>main</StatusBarItem>
          <StatusBarItem align="end">
            {c.dirty.length
              ? x([`${c.dirty.length} unsaved`, `${c.dirty.length} kaydedilmedi`])
              : x(["Saved", "Kaydedildi"])}
          </StatusBarItem>
        </>
      }
    >
      {id ? (
        <CodeArea label={id} value={c.files[id]} onValueChange={(v) => c.edit(id, v)} />
      ) : (
        <EmptyStatePanel className="h-full" title={["No file open", "Açık dosya yok"]} />
      )}
    </EditorWorkspace>
  )
}
export function TerminalWorkspacePage() {
  const x = useText()
  const [list, setList] = React.useState(["1"])
  const [id, setId] = React.useState("1")
  return (
    <TerminalWorkspace
      title={x(["Terminal", "Terminal"])}
      open={{ bottom: false }}
      tabs={{
        tabs: list.map((t) => ({ id: t, title: `shell ${t}` })),
        value: id,
        onValueChange: setId,
        onNewTab: () => {
          const n = String(+list.at(-1)! + 1)
          setList([...list, n])
          setId(n)
        },
        onClose: (t) => {
          if (list.length > 1) {
            const rest = list.filter((o) => o !== t)
            setList(rest)
            if (t === id) setId(rest[0])
          }
        },
        panelId: "terminals",
      }}
      bottom={
        <p className="text-muted-foreground p-3 text-sm">
          {x(["Output of tasks appears here.", "Görev çıktıları burada görünür."])}
        </p>
      }
    >
      <>
        {list.map((t) => (
          <div key={t} hidden={t !== id} className="h-full">
            <TerminalView
              commands={demoCommands}
              greeting={x(["Demo terminal. Type help.", "Demo terminal. help yazın."])}
            />
          </div>
        ))}
      </>
    </TerminalWorkspace>
  )
}
interface Endpoint {
  id: string
  method: "GET" | "POST" | "DELETE"
  path: string
  summary: L
  params?: [string, L][]
  body?: string
  response: string
}
const endpoints: Endpoint[] = [
  {
    id: "list",
    method: "GET",
    path: "/v1/recordings",
    summary: ["List recordings", "Kayıtları listele"],
    params: [
      ["limit", ["How many to return, up to 100", "Kaç kayıt döneceği, en çok 100"]],
      ["after", ["Continue after this id", "Bu kimlikten sonrasından devam et"]],
    ],
    response: '{\n  "items": [{ "id": "rec_1", "duration": 42 }],\n  "next": null\n}',
  },
  {
    id: "create",
    method: "POST",
    path: "/v1/transcriptions",
    summary: ["Transcribe a recording", "Kaydı yazıya dök"],
    body: '{\n  "recording": "rec_1",\n  "language": "tr"\n}',
    response: '{\n  "id": "tr_9",\n  "status": "queued"\n}',
  },
  {
    id: "delete",
    method: "DELETE",
    path: "/v1/recordings/rec_1",
    summary: ["Delete a recording", "Kaydı sil"],
    response: "",
  },
]
const Method = ({ value }: { value: string }) => (
  <Badge
    variant={value === "DELETE" ? "destructive" : value === "POST" ? "default" : "secondary"}
    className="font-mono"
  >
    {value}
  </Badge>
)
/** Request builder. The default sender answers from mock data and never leaves the page. */
export function ApiClientPage({
  send = async (method: string, path: string) => {
    await wait(350)
    const hit = endpoints.find((e) => e.method === method && e.path === path.split("?")[0])
    return hit
      ? { status: hit.response ? 200 : 204, body: hit.response }
      : { status: 404, body: '{ "error": "not_found" }' }
  },
}: {
  send?: (method: string, path: string, body?: string) => Promise<{ status: number; body: string }>
}) {
  const x = useText()
  const [r, setR] = React.useState({ method: "GET", path: "/v1/recordings", body: "" })
  const [out, setOut] = React.useState<{ status: number; body: string; ms: number }>()
  const [error, setError] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const submit = async () => {
    setBusy(true)
    setError("")
    const t = performance.now()
    try {
      const o = await send(r.method, r.path, r.body || undefined)
      setOut({ ...o, ms: Math.round(performance.now() - t) })
    } catch (e) {
      setError(String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <SingleSidebarLayout
      title={x(["API client", "API istemcisi"])}
      primary={
        <SidebarSection title={x(["Requests", "İstekler"])}>
          {endpoints.map((e) => (
            <SidebarItem
              key={e.id}
              active={e.path === r.path && e.method === r.method}
              trailing={<span className="font-mono text-2xs">{e.method}</span>}
              onClick={() => {
                setR({ method: e.method, path: e.path, body: e.body ?? "" })
                setOut(undefined)
              }}
            >
              {x(e.summary)}
            </SidebarItem>
          ))}
        </SidebarSection>
      }
    >
      <div className="grid gap-4 p-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          <NativeSelect
            aria-label={x(["Method", "Yöntem"])}
            value={r.method}
            onChange={(e) => setR({ ...r, method: e.target.value })}
          >
            {["GET", "POST", "PUT", "DELETE"].map((m) => (
              <NativeSelectOption key={m}>{m}</NativeSelectOption>
            ))}
          </NativeSelect>
          <Input
            aria-label={x(["Address", "Adres"])}
            className="font-mono"
            value={r.path}
            onChange={(e) => setR({ ...r, path: e.target.value })}
          />
          <Button type="submit" disabled={busy || !r.path}>
            {busy ? <Spinner /> : <SendIcon />}
            {x(["Send", "Gönder"])}
          </Button>
        </form>
        {r.method !== "GET" && (
          <Textarea
            aria-label={x(["Body", "Gövde"])}
            rows={5}
            className="font-mono text-xs"
            value={r.body}
            onChange={(e) => setR({ ...r, body: e.target.value })}
          />
        )}
        <section aria-live="polite">
          <div className="mb-2 flex items-center gap-2">
            <Text variant="subheading" as="h2">
              {x(["Response", "Yanıt"])}
            </Text>
            {out && (
              <>
                <Badge variant={out.status < 400 ? "secondary" : "destructive"}>{out.status}</Badge>
                <span className="text-muted-foreground text-xs">{out.ms} ms</span>
              </>
            )}
          </div>
          {error ? (
            <p className="text-destructive text-sm">{error}</p>
          ) : out ? (
            <CodeSnippet code={out.body || "–"} />
          ) : (
            <p className="text-muted-foreground text-sm">
              {x(["Send a request to see the response.", "Yanıtı görmek için istek gönderin."])}
            </p>
          )}
        </section>
      </div>
    </SingleSidebarLayout>
  )
}
export function ApiExplorerPage() {
  const x = useText()
  const [id, setId] = React.useState("list")
  const [ran, setRan] = React.useState(false)
  const e = endpoints.find((o) => o.id === id)!
  return (
    <InspectorWorkspace
      title={x(["API explorer", "API gezgini"])}
      primary={
        <SidebarSection title={x(["Endpoints", "Uç noktalar"])}>
          {endpoints.map((o) => (
            <SidebarItem
              key={o.id}
              active={o.id === id}
              onClick={() => {
                setId(o.id)
                setRan(false)
              }}
            >
              {x(o.summary)}
            </SidebarItem>
          ))}
        </SidebarSection>
      }
      secondary={
        <div className="p-3">
          <Text variant="subheading" as="h2" className="mb-2">
            {x(["Example", "Örnek"])}
          </Text>
          <CodeSnippet code={`curl -X ${e.method} https://api.example.com${e.path}`} />
          <Button size="sm" className="mt-3" onClick={() => setRan(true)}>
            <PlayIcon />
            {x(["Try it", "Dene"])}
          </Button>
          {ran && (
            <div className="mt-3">
              <CodeSnippet code={e.response || "204 No Content"} />
            </div>
          )}
        </div>
      }
    >
      <EndpointDoc endpoint={e} />
    </InspectorWorkspace>
  )
}
function EndpointDoc({ endpoint: e }: { endpoint: Endpoint }) {
  const x = useText()
  return (
    <section id={e.id} className="mx-auto max-w-2xl p-6">
      <Text variant="heading" as="h2">
        {x(e.summary)}
      </Text>
      <p className="mt-1.5 flex items-center gap-2 font-mono text-sm">
        <Method value={e.method} />
        {e.path}
      </p>
      {e.params && (
        <Table className="mt-5">
          <TableHeader>
            <TableRow>
              <TableHead>{x(["Parameter", "Parametre"])}</TableHead>
              <TableHead>{x(["Description", "Açıklama"])}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {e.params.map(([n, d]) => (
              <TableRow key={n}>
                <TableCell className="font-mono text-xs">{n}</TableCell>
                <TableCell>{x(d)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {e.body && (
        <>
          <Text variant="subheading" as="h3" className="mt-5 mb-2">
            {x(["Body", "Gövde"])}
          </Text>
          <CodeSnippet code={e.body} />
        </>
      )}
      {e.response && (
        <>
          <Text variant="subheading" as="h3" className="mt-5 mb-2">
            {x(["Response", "Yanıt"])}
          </Text>
          <CodeSnippet code={e.response} />
        </>
      )}
    </section>
  )
}
export function ApiDocumentationPage() {
  const x = useText()
  return (
    <DocumentationLayout
      header={<span className="font-medium">Example API</span>}
      navigation={
        <nav aria-label={x(["Endpoints", "Uç noktalar"])}>
          {endpoints.map((e) => (
            <a
              key={e.id}
              href={`#${e.id}`}
              className="text-muted-foreground hover:text-foreground block py-1 text-sm"
            >
              {x(e.summary)}
            </a>
          ))}
        </nav>
      }
    >
      <Text variant="title">{x(["Recordings API", "Kayıt API'si"])}</Text>
      <p className="text-muted-foreground mt-2">
        {x([
          "Send your key in the Authorization header. Every response is JSON.",
          "Anahtarınızı Authorization başlığında gönderin. Tüm yanıtlar JSON biçimindedir.",
        ])}
      </p>
      {endpoints.map((e) => (
        <EndpointDoc key={e.id} endpoint={e} />
      ))}
    </DocumentationLayout>
  )
}
type Level = "info" | "warn" | "error"
const messages: [Level, string, string][] = [
  ["info", "audio", "stream opened at 48000 Hz"],
  ["info", "agent", "run started: release notes"],
  ["warn", "network", "retrying in 2 s (attempt 1)"],
  ["info", "sync", "12 files checked"],
  ["error", "audio", "device disconnected: USB microphone"],
  ["info", "audio", "switched to default device"],
]
export function LogViewerPage() {
  const x = useText()
  const { lower, date } = useLocale()
  const [rows, setRows] = React.useState(() =>
    Array.from({ length: 24 }, (_, i) => ({
      id: i,
      at: NOW - (24 - i) * 1700,
      m: messages[i % messages.length],
    })),
  )
  const [live, setLive] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<Record<string, string>>({})
  React.useEffect(() => {
    if (!live) return
    const t = setInterval(
      () =>
        setRows((r) => [
          ...r.slice(-499),
          { id: r.at(-1)!.id + 1, at: r.at(-1)!.at + 900, m: messages[(r.at(-1)!.id + 1) % messages.length] },
        ]),
      900,
    )
    return () => clearInterval(t)
  }, [live])
  const shown = rows.filter(
    (r) => (!filter.level || r.m[0] === filter.level) && lower(r.m.join(" ")).includes(lower(query)),
  )
  return (
    <DashboardLayout
      title={x(["Logs", "Günlükler"])}
      actions={
        <Button size="sm" variant="outline" aria-pressed={live} onClick={() => setLive(!live)}>
          {live ? <PauseIcon /> : <PlayIcon />}
          {x(live ? ["Pause", "Duraklat"] : ["Follow", "Canlı izle"])}
        </Button>
      }
    >
      <FilterToolbar
        query={query}
        onQueryChange={setQuery}
        value={filter}
        onValueChange={setFilter}
        filters={[
          {
            id: "level",
            label: ["Level", "Düzey"],
            options: [
              { value: "info", label: ["Info", "Bilgi"] },
              { value: "warn", label: ["Warning", "Uyarı"] },
              { value: "error", label: ["Error", "Hata"] },
            ],
          },
        ]}
      />
      <div
        tabIndex={0}
        role="log"
        aria-live="off"
        aria-label={x(["Log lines", "Günlük satırları"])}
        dir="ltr"
        className="bg-surface-recessed max-h-[32rem] overflow-auto rounded-lg border p-2 font-mono text-xs leading-5"
      >
        {shown.map((r) => (
          <div key={r.id} className="flex gap-3">
            <span className="text-subtle-foreground shrink-0">
              {date(r.at, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
            <span
              className={cn(
                "w-10 shrink-0",
                r.m[0] === "error"
                  ? "text-destructive"
                  : r.m[0] === "warn"
                    ? "text-warning"
                    : "text-muted-foreground",
              )}
            >
              {r.m[0]}
            </span>
            <span className="text-muted-foreground w-16 shrink-0">{r.m[1]}</span>
            <span>{r.m[2]}</span>
          </div>
        ))}
        {!shown.length && <p className="p-2">{x(["No lines match", "Eşleşen satır yok"])}</p>}
      </div>
    </DashboardLayout>
  )
}
export function DiagnosticsCenterPage() {
  const x = useText()
  return (
    <DashboardLayout
      className="mx-auto max-w-2xl"
      title={x(["Diagnostics", "Tanılama"])}
      description={x([
        "Checks run on this device. Nothing is sent.",
        "Denetimler bu cihazda çalışır. Hiçbir şey gönderilmez.",
      ])}
    >
      <DiagnosticsPanel
        checks={[
          {
            id: "storage",
            label: ["Local storage", "Yerel depolama"],
            run: async () => {
              await wait(300)
              try {
                localStorage.setItem("kaiwen-check", "1")
                localStorage.removeItem("kaiwen-check")
                return { ok: true }
              } catch {
                return { ok: false, detail: ["Storage is blocked", "Depolama engelli"] }
              }
            },
          },
          {
            id: "audio",
            label: ["Audio recording support", "Ses kayıt desteği"],
            run: async () => {
              await wait(500)
              return typeof MediaRecorder === "undefined"
                ? { ok: false, detail: ["This browser cannot record", "Bu tarayıcı kayıt yapamıyor"] }
                : { ok: true }
            },
          },
          {
            id: "net",
            label: ["Network", "Ağ"],
            run: async () => {
              await wait(700)
              return navigator.onLine
                ? { ok: true }
                : { ok: false, detail: ["You are offline", "Çevrimdışısınız"] }
            },
          },
        ]}
      />
    </DashboardLayout>
  )
}
export function SystemMonitorPage() {
  const x = useText()
  const [tick, setTick] = React.useState(0)
  const [live, setLive] = React.useState(true)
  React.useEffect(() => {
    if (!live) return
    const t = setInterval(() => setTick((n) => n + 1), 2000)
    return () => clearInterval(t)
  }, [live])
  const cpu = series(30, 34, 14, tick),
    mem = series(30, 58, 4, tick)
  return (
    <DashboardLayout
      title={x(["System monitor", "Sistem izleme"])}
      description={x(["Sample values", "Örnek değerler"])}
      actions={
        <Button size="sm" variant="outline" onClick={() => setLive(!live)}>
          {live ? <PauseIcon /> : <PlayIcon />}
          {x(live ? ["Pause", "Duraklat"] : ["Resume", "Sürdür"])}
        </Button>
      }
    >
      <StatisticsRow
        metrics={[
          { id: "c", label: ["Processor", "İşlemci"], value: `${cpu.at(-1)}%` },
          { id: "m", label: ["Memory", "Bellek"], value: `${mem.at(-1)}%` },
          { id: "d", label: ["Disk", "Disk"], value: "71%" },
          { id: "n", label: ["Network", "Ağ"], value: "2.4 MB/s" },
        ]}
      />
      <ChartPanel
        type="line"
        title={["Last minute", "Son bir dakika"]}
        index="t"
        data={cpu.map((c, i) => ({ t: `-${(29 - i) * 2}s`, cpu: c, mem: mem[i] }))}
        series={[
          { key: "cpu", label: ["Processor %", "İşlemci %"] },
          { key: "mem", label: ["Memory %", "Bellek %"] },
        ]}
      />
    </DashboardLayout>
  )
}
const db: Record<string, { columns: string[]; rows: (string | number)[][] }> = {
  recordings: {
    columns: ["id", "title", "duration", "language"],
    rows: [
      [1, "Interview 04", 1840, "tr"],
      [2, "Memo 113", 42, "en"],
      [3, "Podcast draft", 3120, "en"],
    ],
  },
  notes: {
    columns: ["id", "title", "words"],
    rows: [
      [1, "Release plan", 412],
      [2, "Audio notes", 96],
    ],
  },
}
/** Reads tables from the supplied data. The query field accepts only `select * from <table> [limit n]`. */
export function DatabaseExplorerPage() {
  const x = useText()
  const [sql, setSql] = React.useState("select * from recordings limit 50")
  const [ran, setRan] = React.useState(sql)
  const match = /^\s*select\s+\*\s+from\s+(\w+)(?:\s+limit\s+(\d+))?\s*;?\s*$/i.exec(ran)
  const table = match && Object.hasOwn(db, match[1]) ? db[match[1]] : undefined
  const open = (t: string) => {
    const q = `select * from ${t} limit 50`
    setSql(q)
    setRan(q)
  }
  return (
    <SingleSidebarLayout
      title={x(["Database", "Veritabanı"])}
      primary={
        <SidebarSection title="local.db">
          {Object.entries(db).map(([t, d]) => (
            <SidebarItem
              key={t}
              icon={<TableIcon />}
              active={match?.[1] === t}
              trailing={d.rows.length}
              onClick={() => open(t)}
            >
              {t}
            </SidebarItem>
          ))}
        </SidebarSection>
      }
      statusBar={<StatusBarItem icon={<DatabaseIcon />}>{x(["Read only", "Salt okunur"])}</StatusBarItem>}
    >
      <div className="grid gap-4 p-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            setRan(sql)
          }}
        >
          <Input
            aria-label="SQL"
            className="font-mono text-xs"
            value={sql}
            onChange={(e) => setSql(e.target.value)}
          />
          <Button type="submit">
            <PlayIcon />
            {x(["Run", "Çalıştır"])}
          </Button>
        </form>
        {table ? (
          <Table>
            <TableHeader>
              <TableRow>
                {table.columns.map((c) => (
                  <TableHead key={c} className="font-mono">
                    {c}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.rows.slice(0, Number(match?.[2] ?? 50)).map((r) => (
                <TableRow key={r[0]}>
                  {r.map((v, i) => (
                    <TableCell key={i} className="tabular-nums">
                      {v}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p role="alert" className="text-destructive text-sm">
            {x([
              "This demo understands: select * from recordings limit 10",
              "Bu demo şunu anlar: select * from recordings limit 10",
            ])}
          </p>
        )}
      </div>
    </SingleSidebarLayout>
  )
}
export interface DiffLine {
  type: "add" | "remove" | "same"
  text: string
}
const diff: DiffLine[] = [
  { type: "same", text: "export function stop(stream: MediaStream) {" },
  { type: "remove", text: "  recorder.stop()" },
  { type: "add", text: "  if (recorder.state !== 'inactive') recorder.stop()" },
  { type: "add", text: "  stream.getTracks().forEach((t) => t.stop())" },
  { type: "same", text: "}" },
]
export function DiffView({
  lines,
  onLine,
  label,
}: {
  lines: DiffLine[]
  onLine?: (i: number) => void
  label: string
}) {
  const x = useText()
  let a = 0,
    b = 0
  const names: Record<DiffLine["type"], L> = {
    add: ["Added", "Eklendi"],
    remove: ["Removed", "Silindi"],
    same: ["Unchanged", "Aynı"],
  }
  return (
    <table dir="ltr" aria-label={label} className="w-full border-collapse font-mono text-xs leading-5">
      <tbody>
        {lines.map((l, i) => {
          const left = l.type !== "add" ? ++a : "",
            right = l.type !== "remove" ? ++b : ""
          return (
            <tr
              key={i}
              className={cn(
                "group",
                l.type === "add" && "bg-success/10",
                l.type === "remove" && "bg-destructive/10",
              )}
            >
              <td className="text-subtle-foreground w-9 pe-2 text-end select-none">{left}</td>
              <td className="text-subtle-foreground w-9 pe-2 text-end select-none">{right}</td>
              <td className="w-5 text-center">
                <span aria-hidden>{l.type === "add" ? "+" : l.type === "remove" ? "−" : ""}</span>
                <span className="sr-only">{x(names[l.type])}</span>
              </td>
              <td className="whitespace-pre-wrap">{l.text}</td>
              {onLine && (
                <td className="w-7">
                  <IconButton
                    size="xs"
                    label={x([`Comment on line ${i + 1}`, `${i + 1}. satıra yorum yap`])}
                    className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                    onClick={() => onLine(i)}
                  >
                    <PlusIcon />
                  </IconButton>
                </td>
              )}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
export function DiffReviewPage() {
  const x = useText()
  const [line, setLine] = React.useState<number>()
  const [draft, setDraft] = React.useState("")
  const [comments, setComments] = React.useState<{ line: number; text: string }[]>([])
  const [verdict, setVerdict] = React.useState<"ok" | "changes">()
  return (
    <DashboardLayout
      title={x(["Stop every track", "Tüm izleri durdur"])}
      description="audio-buffer → main"
      actions={
        <>
          <Button
            size="sm"
            variant="outline"
            aria-pressed={verdict === "changes"}
            onClick={() => setVerdict("changes")}
          >
            {x(["Request changes", "Değişiklik iste"])}
          </Button>
          <Button size="sm" aria-pressed={verdict === "ok"} onClick={() => setVerdict("ok")}>
            <CheckIcon />
            {x(["Approve", "Onayla"])}
          </Button>
        </>
      }
    >
      <p role="status" className="text-sm">
        {verdict &&
          x(
            verdict === "ok"
              ? ["You approved this change.", "Bu değişikliği onayladınız."]
              : ["You asked for changes.", "Değişiklik istediniz."],
          )}
      </p>
      <section className="overflow-hidden rounded-lg border">
        <h2 className="bg-surface-recessed border-b px-3 py-1.5 font-mono text-xs">src/recorder.ts</h2>
        <DiffView label="src/recorder.ts" lines={diff} onLine={setLine} />
      </section>
      {line !== undefined && (
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            setComments([...comments, { line, text: draft }])
            setDraft("")
            setLine(undefined)
          }}
        >
          <Textarea
            autoFocus
            aria-label={x([`Comment on line ${line + 1}`, `${line + 1}. satıra yorum`])}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex gap-2">
            <Button size="sm" type="submit" disabled={!draft.trim()}>
              {x(["Comment", "Yorum yap"])}
            </Button>
            <Button size="sm" type="button" variant="ghost" onClick={() => setLine(undefined)}>
              {x(["Cancel", "Vazgeç"])}
            </Button>
          </div>
        </form>
      )}
      <ul className="divide-y text-sm">
        {comments.map((c, i) => (
          <li key={i} className="py-2">
            <span className="text-muted-foreground font-mono text-xs">:{c.line + 1}</span> {c.text}
          </li>
        ))}
      </ul>
    </DashboardLayout>
  )
}
export function GitWorkspacePage() {
  const x = useText()
  const [files, setFiles] = React.useState([
    { name: "src/recorder.ts", staged: true },
    { name: "src/format.ts", staged: false },
    { name: "README.md", staged: false },
  ])
  const [message, setMessage] = React.useState("")
  const [log, setLog] = React.useState([
    { id: "6c40d05", text: "Add tree view" },
    { id: "577b06d", text: "Add audio controls" },
  ])
  const staged = files.filter((f) => f.staged)
  const list = (on: boolean) =>
    files
      .filter((f) => f.staged === on)
      .map((f) => (
        <li key={f.name} className="flex items-center gap-1 ps-2 text-sm">
          <span className="min-w-0 flex-1 truncate">{f.name}</span>
          <IconButton
            size="xs"
            label={
              on
                ? x([`Unstage ${f.name}`, `Hazırlıktan çıkar: ${f.name}`])
                : x([`Stage ${f.name}`, `Hazırla: ${f.name}`])
            }
            onClick={() => setFiles(files.map((o) => (o === f ? { ...o, staged: !on } : o)))}
          >
            {on ? <MinusIcon /> : <PlusIcon />}
          </IconButton>
        </li>
      ))
  return (
    <SingleSidebarLayout
      title={x(["Source control", "Kaynak denetimi"])}
      statusBar={<StatusBarItem icon={<GitBranchIcon />}>main</StatusBarItem>}
      primary={
        <div className="p-2">
          <form
            className="mb-3 grid gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              setLog([{ id: `a${log.length}f91c2`, text: message }, ...log])
              setFiles(files.filter((f) => !f.staged))
              setMessage("")
            }}
          >
            <Textarea
              aria-label={x(["Commit message", "İşleme mesajı"])}
              placeholder={x(["Message", "Mesaj"])}
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button size="sm" type="submit" disabled={!message.trim() || !staged.length}>
              {x([`Commit ${staged.length} files`, `${staged.length} dosyayı işle`])}
            </Button>
          </form>
          <SidebarSection title={x(["Staged", "Hazır"])}>
            <ul>{list(true)}</ul>
          </SidebarSection>
          <SidebarSection title={x(["Changes", "Değişiklikler"])}>
            <ul>{list(false)}</ul>
          </SidebarSection>
          <SidebarSection title={x(["History", "Geçmiş"])}>
            <ul className="px-2 text-sm">
              {log.map((l) => (
                <li key={l.id} className="truncate py-0.5">
                  <code className="text-muted-foreground text-xs">{l.id}</code> {l.text}
                </li>
              ))}
            </ul>
          </SidebarSection>
        </div>
      }
    >
      <h2 className="border-b px-3 py-2 font-mono text-xs">src/recorder.ts</h2>
      <DiffView label="src/recorder.ts" lines={diff} />
    </SingleSidebarLayout>
  )
}
export function ConfigurationEditorPage() {
  const x = useText()
  const start = '{\n  "sampleRate": 48000,\n  "language": "tr",\n  "agents": { "parallel": 3 }\n}'
  const [text, setText] = React.useState(start)
  const [saved, setSaved] = React.useState(start)
  let error = "",
    keys: [string, unknown][] = []
  try {
    const v = JSON.parse(text) as object
    if (!v || typeof v !== "object" || Array.isArray(v))
      error = x(["The top level must be an object.", "En üst düzey bir nesne olmalı."])
    else keys = Object.entries(v)
  } catch (e) {
    error = (e as Error).message
  }
  return (
    <DashboardLayout
      title="config.json"
      actions={
        <>
          <Button size="sm" variant="ghost" disabled={text === saved} onClick={() => setText(saved)}>
            {x(["Discard", "Vazgeç"])}
          </Button>
          <Button size="sm" disabled={!!error || text === saved} onClick={() => setSaved(text)}>
            {x(["Save", "Kaydet"])}
          </Button>
        </>
      }
    >
      <Tabs defaultValue="text">
        <TabsList>
          <TabsTrigger value="text">JSON</TabsTrigger>
          <TabsTrigger value="table">{x(["Table", "Tablo"])}</TabsTrigger>
        </TabsList>
        <TabsContent value="text">
          <div className="h-72 rounded-lg border">
            <CodeArea label="config.json" value={text} onValueChange={setText} />
          </div>
        </TabsContent>
        <TabsContent value="table">
          <Table>
            <TableBody>
              {keys.map(([k, v]) => (
                <TableRow key={k}>
                  <TableCell className="font-mono text-xs">{k}</TableCell>
                  <TableCell className="font-mono text-xs">{JSON.stringify(v)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
      <p role="status" className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>
        {error ||
          x(
            text === saved
              ? ["Saved", "Kaydedildi"]
              : ["Valid, not saved yet", "Geçerli, henüz kaydedilmedi"],
          )}
      </p>
    </DashboardLayout>
  )
}
export const pages = {
  "developer-workspace": DeveloperWorkspacePage,
  "code-editor": () => <DeveloperWorkspacePage bottom={false} />,
  "terminal-workspace": TerminalWorkspacePage,
  "api-client": () => <ApiClientPage />,
  "api-explorer": ApiExplorerPage,
  "api-documentation": ApiDocumentationPage,
  "log-viewer": LogViewerPage,
  "diagnostics-center": DiagnosticsCenterPage,
  "system-monitor": SystemMonitorPage,
  "database-explorer": DatabaseExplorerPage,
  "git-workspace": GitWorkspacePage,
  "diff-review": DiffReviewPage,
  "configuration-editor": ConfigurationEditorPage,
}
