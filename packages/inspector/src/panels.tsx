"use client"

import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  Textarea,
  useOptionalTheme,
} from "@kaiwen-ui/web"
import { createI18n, useLocale } from "@kaiwen-ui/core"
import { PropertyGrid, TreeView, type TreeNode } from "@kaiwen-ui/desktop"
import {
  useSemanticSelector,
  type ActionInfo,
  type ApplicationTreeNode,
  type RuntimeTreeNode,
  type SemanticStore,
} from "@kaiwen-ui/semantic"
import { highlightNode } from "@kaiwen-ui/semantic/web"
import { contrastReport } from "@kaiwen-ui/tokens"
import * as React from "react"
import { auditAccessibility, auditDesign, type Finding } from "./audit.ts"
import { inspectorMessages, type inspectorEn } from "./messages.ts"
import type { InspectorProfiler } from "./profiler.tsx"

type Key = keyof typeof inspectorEn
/** Inspector strings ship with the inspector, so apps need no extra catalog. App overrides still win. */
export function useInspectorT() {
  const { locale, t } = useLocale()
  const own = React.useMemo(() => createI18n({ locale, messages: inspectorMessages }), [locale])
  return React.useCallback(
    (key: Key, values?: Parameters<typeof t>[1]) => {
      const app = t(key, values)
      return app === key ? own.t(key, values) : app
    },
    [t, own],
  )
}

export const Note = ({ children }: { children: React.ReactNode }) => (
  <Text variant="caption" className="p-3">
    {children}
  </Text>
)
const appTree = (list: ApplicationTreeNode[]): TreeNode[] =>
  list.map((p) => ({
    id: p.id,
    name: p.title,
    children: p.children.length ? appTree(p.children) : undefined,
  }))
const nodeTree = (list: RuntimeTreeNode[]): TreeNode[] =>
  list.map((n) => ({
    id: n.instanceId,
    name: n.label ? `${n.label} · ${n.id}` : n.id,
    children: n.children.length ? nodeTree(n.children) : undefined,
  }))
const allIds = (list: TreeNode[]): string[] =>
  list.flatMap((n) => (n.children ? [n.id, ...allIds(n.children)] : []))

function useHighlight() {
  const off = React.useRef<(() => void) | null>(null)
  React.useEffect(() => () => off.current?.(), [])
  return React.useCallback((instanceId: string | null) => {
    off.current?.()
    off.current = instanceId ? highlightNode(instanceId) : null
  }, [])
}
const details = (data: object) =>
  Object.entries(data)
    .filter(([k, v]) => v !== undefined && k !== "children" && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => ({
      id: k,
      label: k,
      value: typeof v === "object" ? <code className="break-all">{JSON.stringify(v)}</code> : String(v),
    }))

function TreePanel({
  nodes,
  empty,
  label,
  detail,
  onSelect,
}: {
  nodes: TreeNode[]
  empty: string
  label: string
  detail: (id: string) => object | undefined
  onSelect?: (id: string) => React.ReactNode
}) {
  const t = useInspectorT()
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState<string>()
  const [collapsed, setCollapsed] = React.useState<string[]>([])
  const ids = allIds(nodes)
  const data = selected === undefined ? undefined : detail(selected)
  if (!nodes.length) return <Note>{empty}</Note>
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_minmax(0,1fr)]">
      <div className="border-b p-1.5">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("inspector.search")}
          aria-label={t("inspector.search")}
        />
      </div>
      <div className="overflow-auto p-1">
        <TreeView
          nodes={nodes}
          label={label}
          query={query}
          selected={selected}
          onSelect={(n) => setSelected(n.id)}
          expanded={ids.filter((i) => !collapsed.includes(i))}
          onExpandedChange={(open) => setCollapsed(ids.filter((i) => !open.includes(i)))}
        />
      </div>
      <div className="overflow-auto border-t">
        {data ? (
          <>
            {onSelect && <div className="flex gap-1.5 border-b p-1.5">{onSelect(selected!)}</div>}
            <PropertyGrid rows={details(data)} />
          </>
        ) : (
          <Note>{t("inspector.selectNode")}</Note>
        )}
      </div>
    </div>
  )
}

const selectApp = (s: SemanticStore) => s.getApplicationTree()
const selectRuntime = (s: SemanticStore) => s.getRuntimeTree()
const selectActions = (s: SemanticStore) => s.findActions()
const selectEvents = (s: SemanticStore) => s.getHistory()
const none: never[] = []

export function ApplicationPanel({ store, allowActions }: { store: SemanticStore; allowActions?: boolean }) {
  const t = useInspectorT()
  const tree = useSemanticSelector(selectApp, none)
  return (
    <TreePanel
      nodes={appTree(tree)}
      label={t("inspector.application")}
      empty={t("inspector.emptyPages")}
      detail={(id) => {
        const find = (l: ApplicationTreeNode[]): ApplicationTreeNode | undefined =>
          l.flatMap((p) => (p.id === id ? [p] : (find(p.children) ?? [])))[0]
        return find(tree)
      }}
      onSelect={(id) => (
        <Button
          size="sm"
          variant="outline"
          disabled={!allowActions}
          title={allowActions ? undefined : t("inspector.runDisabled")}
          onClick={() => void store.navigate(id)}
        >
          {t("inspector.navigate")}
        </Button>
      )}
    />
  )
}
export function RuntimePanel({ store }: { store: SemanticStore }) {
  const t = useInspectorT()
  const highlight = useHighlight()
  const tree = useSemanticSelector(selectRuntime, none)
  return (
    <TreePanel
      nodes={nodeTree(tree)}
      label={t("inspector.runtime")}
      empty={t("inspector.emptyNodes")}
      detail={(id) => store.getNode(id)}
      onSelect={(id) => (
        <Button
          size="sm"
          variant="outline"
          onPointerEnter={() => highlight(id)}
          onPointerLeave={() => highlight(null)}
          onFocus={() => highlight(id)}
          onBlur={() => highlight(null)}
        >
          {t("inspector.highlight")}
        </Button>
      )}
    />
  )
}

function RunAction({ store, action }: { store: SemanticStore; action: ActionInfo }) {
  const t = useInspectorT()
  const [input, setInput] = React.useState("")
  const [output, setOutput] = React.useState("")
  const id = React.useId()
  async function run() {
    let params: unknown
    try {
      params = input.trim() ? JSON.parse(input) : undefined
    } catch {
      return setOutput(t("inspector.invalidJson"))
    }
    // "automation" keeps exposure, permission and confirmation rules in force for developer-triggered runs.
    const { undo: _undo, ...result } = {
      undo: undefined,
      ...(await store.execute(action.id, params, { source: { type: "automation", id: "inspector" } })),
    }
    setOutput(JSON.stringify(result, null, 2) ?? "")
  }
  return (
    <div className="grid gap-1.5 p-2">
      <label htmlFor={id} className="text-(length:--k-text-xs) text-muted-foreground">
        {t("inspector.parameters")}
      </label>
      <Textarea
        id={id}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="font-mono"
        rows={2}
      />
      <Button
        size="sm"
        className="justify-self-start"
        disabled={!action.available}
        onClick={() => void run()}
      >
        {t("inspector.run")}
      </Button>
      <output aria-live="polite">
        {output && (
          <pre className="overflow-auto rounded-md border bg-muted p-2 text-(length:--k-text-xs)">
            {output}
          </pre>
        )}
      </output>
    </div>
  )
}
export function ActionsPanel({ store, allowActions }: { store: SemanticStore; allowActions?: boolean }) {
  const t = useInspectorT()
  const actions = useSemanticSelector(selectActions, none)
  const [selected, setSelected] = React.useState<string>()
  const action = actions.find((a) => a.id === selected)
  if (!actions.length) return <Note>{t("inspector.emptyActions")}</Note>
  return (
    <div className="grid h-full grid-rows-2">
      <ul className="overflow-auto p-1">
        {actions.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              aria-pressed={a.id === selected}
              onClick={() => setSelected(a.id)}
              className="flex min-h-(--k-menu-row) w-full items-center gap-2 rounded-sm px-2 text-start outline-none hover:bg-accent focus-visible:ring-1 focus-visible:ring-ring aria-pressed:bg-accent"
            >
              <span className="truncate">{a.label}</span>
              <code className="truncate text-(length:--k-text-2xs) text-muted-foreground">{a.id}</code>
              <Badge variant="outline" className="ms-auto">
                {t(a.available ? "inspector.available" : "inspector.unavailable")}
              </Badge>
            </button>
          </li>
        ))}
      </ul>
      <div className="overflow-auto border-t">
        {action ? (
          <>
            <PropertyGrid rows={details(action)} />
            {allowActions ? (
              <RunAction key={action.id} store={store} action={action} />
            ) : (
              <Note>{t("inspector.runDisabled")}</Note>
            )}
          </>
        ) : (
          <Note>{t("inspector.selectNode")}</Note>
        )}
      </div>
    </div>
  )
}
export function EventsPanel() {
  const t = useInspectorT()
  const { time } = useLocale()
  const events = useSemanticSelector(selectEvents, none)
  const [query, setQuery] = React.useState("")
  const shown = events
    .filter((e) => JSON.stringify(e).toLowerCase().includes(query.toLowerCase()))
    .slice(-100)
    .reverse()
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <div className="border-b p-1.5">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("inspector.search")}
          aria-label={t("inspector.search")}
        />
      </div>
      {shown.length ? (
        <ol className="overflow-auto p-1 font-mono text-(length:--k-text-2xs)">
          {shown.map(({ at, sequence, type, ...rest }) => (
            <li key={sequence} className="flex gap-2 px-1.5 py-0.5">
              <time className="text-muted-foreground">{time(at, { timeStyle: "medium" })}</time>
              <span>{type}</span>
              <span className="truncate text-muted-foreground">
                {Object.values(rest)
                  .filter((v) => typeof v === "string")
                  .join(" · ")}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <Note>{t("inspector.emptyEvents")}</Note>
      )}
    </div>
  )
}

export function TokensPanel() {
  const t = useInspectorT()
  const theme = useOptionalTheme()
  if (!theme) return <Note>{t("inspector.unsupported")}</Note>
  const { resolved } = theme
  return (
    <div className="h-full overflow-auto">
      <PropertyGrid
        rows={details({
          theme: theme.theme.name,
          mode: theme.resolvedMode,
          density: theme.density,
          motion: theme.resolvedMotion,
          contrast: theme.contrast,
        })}
      />
      <ul className="grid grid-cols-2 gap-x-3 border-t p-2">
        {Object.entries(resolved.colors).map(([name, value]) => (
          <li key={name} className="flex items-center gap-1.5 py-0.5 text-(length:--k-text-xs)">
            <span className="size-3 shrink-0 rounded-xs border" style={{ background: `var(--${name})` }} />
            <span className="truncate" title={value}>
              {name}
            </span>
          </li>
        ))}
      </ul>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("inspector.contrast")}</TableHead>
            <TableHead />
            <TableHead>{t("inspector.level")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contrastReport(resolved).map((c) => (
            <TableRow key={`${c.foreground}/${c.background}`}>
              <TableCell>
                {c.foreground} / {c.background}
              </TableCell>
              <TableCell className={c.passes ? undefined : "text-destructive"}>
                {c.ratio.toFixed(2)}
              </TableCell>
              <TableCell>{c.required}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function AuditPanel({ run }: { run: () => Finding[] | Promise<Finding[]> }) {
  const t = useInspectorT()
  const [state, setState] = React.useState<{ busy?: boolean; findings?: Finding[]; error?: string }>({})
  async function start() {
    setState({ busy: true })
    try {
      setState({ findings: await run() })
    } catch (e) {
      setState({ error: e instanceof Error ? e.message : String(e) })
    }
  }
  return (
    <div className="grid h-full grid-rows-[auto_minmax(0,1fr)]">
      <div className="flex items-center gap-2 border-b p-1.5">
        <Button size="sm" variant="outline" disabled={state.busy} onClick={() => void start()}>
          {t(state.busy ? "inspector.auditing" : "inspector.audit")}
        </Button>
        <span role="status" className="text-(length:--k-text-xs) text-muted-foreground">
          {state.findings
            ? state.findings.length
              ? t("inspector.findings", { count: state.findings.length })
              : t("inspector.noFindings")
            : !state.busy && !state.error && t("inspector.notRun")}
        </span>
      </div>
      <div className="overflow-auto">
        {state.error && (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}
        <ul>
          {state.findings?.map((f, i) => (
            <li key={i} className="border-b">
              <button
                type="button"
                disabled={!f.element}
                onClick={() => f.element?.scrollIntoView({ block: "center" })}
                className="w-full px-2.5 py-1.5 text-start text-(length:--k-text-xs) outline-none hover:bg-accent focus-visible:ring-1 focus-visible:ring-ring"
              >
                <span className={f.severity === "error" ? "text-destructive" : "text-warning"}>{f.rule}</span>{" "}
                <span>{f.message}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
export const AccessibilityPanel = () => <AuditPanel run={() => auditAccessibility()} />
export function DesignPanel({ store }: { store?: SemanticStore | null }) {
  const theme = useOptionalTheme()
  return (
    <AuditPanel
      run={() => auditDesign(document, store, { minTarget: theme?.density === "touch" ? 44 : 0 })}
    />
  )
}

export function PerformancePanel({
  store,
  profiler,
}: {
  store?: SemanticStore | null
  profiler?: InspectorProfiler
}) {
  const t = useInspectorT()
  const { number } = useLocale()
  const [, refresh] = React.useReducer((n: number) => n + 1, 0)
  const longTasks = React.useRef<number | null>(null)
  React.useEffect(() => {
    const timer = setInterval(refresh, 1000)
    let observer: PerformanceObserver | undefined
    if (
      typeof PerformanceObserver !== "undefined" &&
      PerformanceObserver.supportedEntryTypes?.includes("longtask")
    ) {
      longTasks.current = 0
      observer = new PerformanceObserver((list) => {
        longTasks.current = (longTasks.current ?? 0) + list.getEntries().length
      })
      observer.observe({ type: "longtask" })
    }
    return () => {
      clearInterval(timer)
      observer?.disconnect()
    }
  }, [])
  const history = store?.getHistory() ?? []
  const commits = profiler?.get()
  const ms = (v: number) => number(v, { style: "unit", unit: "millisecond", maximumFractionDigits: 2 })
  const slowest = history
    .flatMap((e) =>
      "durationMs" in e && e.durationMs !== undefined ? [{ id: e.actionId, ms: e.durationMs }] : [],
    )
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 5)
  const rows = [
    { id: "nodes", label: t("inspector.nodes"), value: number(store?.size ?? 0) },
    {
      id: "rate",
      label: t("inspector.eventRate"),
      value: number(history.filter((e) => e.at > Date.now() - 60_000).length),
    },
    { id: "dom", label: t("inspector.domNodes"), value: number(document.getElementsByTagName("*").length) },
    {
      id: "commits",
      label: t("inspector.commits"),
      value: commits ? number(commits.commits) : t("inspector.unsupported"),
    },
    { id: "last", label: t("inspector.lastCommit"), value: commits?.commits ? ms(commits.last) : "–" },
    {
      id: "long",
      label: t("inspector.longTasks"),
      value: longTasks.current === null ? t("inspector.unsupported") : number(longTasks.current),
    },
  ]
  return (
    <div className="h-full overflow-auto">
      <PropertyGrid rows={rows} />
      {slowest.length > 0 && (
        <>
          <Text variant="caption" className="border-t px-3 pt-2">
            {t("inspector.slowest")}
          </Text>
          <PropertyGrid rows={slowest.map((s, i) => ({ id: String(i), label: s.id, value: ms(s.ms) }))} />
        </>
      )}
    </div>
  )
}
