"use client"

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  cn,
  CopyButton,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  Progress,
  Spinner,
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from "@kaiwen-ui/web"
import { ConnectionStatus } from "@kaiwen-ui/web/ai"
import { useLocale, useT, type ConnectionState } from "@kaiwen-ui/core"
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  CircleXIcon,
  PauseIcon,
  PlayIcon,
  RotateCwIcon,
  ShieldIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"
import { useText, type L } from "../text.ts"
import { EmptyStatePanel } from "./data.tsx"

export interface AppNotification {
  id: string
  title: L
  body?: L
  at: number
  read?: boolean
  tone?: "info" | "warning" | "error"
}
export function NotificationCenter({
  items,
  onItemsChange,
  now,
  onOpen,
}: {
  items: AppNotification[]
  onItemsChange: (items: AppNotification[]) => void
  now: number
  onOpen?: (id: string) => void
}) {
  const x = useText()
  const { relativeTime } = useLocale()
  const [tab, setTab] = React.useState("all")
  const unread = items.filter((i) => !i.read)
  const shown = tab === "unread" ? unread : items
  const read = (id: string) => onItemsChange(items.map((i) => (i.id === id ? { ...i, read: true } : i)))
  return (
    <section aria-label={x(["Notifications", "Bildirimler"])}>
      <div className="flex items-center gap-2 border-b px-2 pb-2">
        <ToggleGroup
          type="single"
          size="sm"
          aria-label={x(["Show", "Göster"])}
          value={tab}
          onValueChange={(v) => v && setTab(v)}
        >
          <ToggleGroupItem value="all">{x(["All", "Tümü"])}</ToggleGroupItem>
          <ToggleGroupItem value="unread">
            {x(["Unread", "Okunmamış"])}
            {unread.length > 0 && <span className="tabular-nums">({unread.length})</span>}
          </ToggleGroupItem>
        </ToggleGroup>
        <Button
          variant="ghost"
          size="sm"
          className="ms-auto"
          disabled={!unread.length}
          onClick={() => onItemsChange(items.map((i) => ({ ...i, read: true })))}
        >
          {x(["Mark all read", "Tümünü okundu say"])}
        </Button>
      </div>
      {shown.length ? (
        <ul>
          {shown.map((n) => (
            <li key={n.id} className="hover:bg-accent flex gap-2.5 border-b px-3 py-2.5">
              <span
                className={cn(
                  "mt-1.5 size-1.5 shrink-0 rounded-full",
                  n.read
                    ? "bg-transparent"
                    : n.tone === "error"
                      ? "bg-destructive"
                      : n.tone === "warning"
                        ? "bg-warning"
                        : "bg-brand",
                )}
              />
              <button
                type="button"
                onClick={() => {
                  read(n.id)
                  onOpen?.(n.id)
                }}
                className="focus-visible:ring-ring min-w-0 flex-1 rounded-sm text-start outline-none focus-visible:ring-2"
              >
                <span className={cn("block text-sm", !n.read && "font-medium")}>
                  {x(n.title)}
                  {!n.read && <span className="sr-only"> ({x(["unread", "okunmadı"])})</span>}
                </span>
                {n.body && <span className="text-muted-foreground block text-xs">{x(n.body)}</span>}
                <span className="text-subtle-foreground text-2xs">{relativeTime(n.at, now)}</span>
              </button>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={x([`Dismiss: ${n.title[0]}`, `Kapat: ${n.title[1]}`])}
                onClick={() => onItemsChange(items.filter((i) => i.id !== n.id))}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyStatePanel title={["You are all caught up", "Hepsi okundu"]} />
      )}
    </section>
  )
}
export interface UpdateInfo {
  version: string
  current: string
  bytes: number
  notes: L[]
}
type UpdateState = "available" | "downloading" | "ready" | "error"
/** Drives any updater through one async function that reports progress. */
export function UpdatePanel({
  update,
  download,
  onRestart,
}: {
  update: UpdateInfo
  download: (onProgress: (fraction: number) => void, signal: AbortSignal) => Promise<void>
  onRestart: () => void
}) {
  const x = useText()
  const t = useT()
  const { fileSize, percent } = useLocale()
  const [state, setState] = React.useState<UpdateState>("available")
  const [progress, setProgress] = React.useState(0)
  const abort = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => abort.current?.abort(), [])
  async function start() {
    const c = (abort.current = new AbortController())
    setState("downloading")
    setProgress(0)
    try {
      await download(setProgress, c.signal)
      setState("ready")
    } catch {
      setState(c.signal.aborted ? "available" : "error")
    }
  }
  return (
    <section className="rounded-lg border p-4">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1 basis-52">
          <Text variant="subheading" as="h2">
            {x([`Version ${update.version}`, `Sürüm ${update.version}`])}
          </Text>
          <p className="text-muted-foreground text-xs">
            {x([`You have ${update.current}`, `Yüklü sürüm: ${update.current}`])} · {fileSize(update.bytes)}
          </p>
        </div>
        {state === "available" && (
          <Button size="sm" onClick={() => void start()}>
            {x(["Download", "İndir"])}
          </Button>
        )}
        {state === "downloading" && (
          <Button size="sm" variant="outline" onClick={() => abort.current?.abort()}>
            {t("common.cancel")}
          </Button>
        )}
        {state === "ready" && (
          <Button size="sm" onClick={onRestart}>
            {x(["Restart to update", "Güncellemek için yeniden başlat"])}
          </Button>
        )}
        {state === "error" && (
          <Button size="sm" onClick={() => void start()}>
            {t("common.retry")}
          </Button>
        )}
      </div>
      {state === "downloading" && (
        <div className="mt-3 flex items-center gap-3">
          <Progress
            aria-label={x(["Download progress", "İndirme durumu"])}
            value={progress * 100}
            className="flex-1"
          />
          <span className="w-10 text-end text-xs tabular-nums">{percent(progress)}</span>
        </div>
      )}
      {state === "error" && (
        <p role="alert" className="text-destructive mt-2 text-xs">
          {x([
            "The download was interrupted. Nothing was installed.",
            "İndirme kesildi. Hiçbir şey yüklenmedi.",
          ])}
        </p>
      )}
      <ul className="mt-3 list-disc ps-5 text-sm">
        {update.notes.map((n) => (
          <li key={n[0]}>{x(n)}</li>
        ))}
      </ul>
    </section>
  )
}
export interface Transfer {
  id: string
  name: string
  bytes: number
  received: number
  state: "active" | "paused" | "queued" | "done" | "error"
}
export function DownloadQueue({
  transfers,
  onAction,
}: {
  transfers: Transfer[]
  onAction: (id: string, action: "pause" | "resume" | "cancel" | "retry" | "remove") => void
}) {
  const x = useText()
  const { fileSize } = useLocale()
  const labels: Record<Transfer["state"], L> = {
    active: ["Downloading", "İndiriliyor"],
    paused: ["Paused", "Duraklatıldı"],
    queued: ["Queued", "Sırada"],
    done: ["Complete", "Tamamlandı"],
    error: ["Failed", "Başarısız"],
  }
  if (!transfers.length) return <EmptyStatePanel title={["No downloads", "İndirme yok"]} />
  return (
    <ul className="divide-separator divide-y">
      {transfers.map((d) => (
        <li key={d.id} className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{d.name}</p>
            {d.state !== "done" && (
              <Progress aria-label={d.name} value={(d.received / d.bytes) * 100} className="my-1.5" />
            )}
            <p
              className={cn(
                "text-muted-foreground text-xs tabular-nums",
                d.state === "error" && "text-destructive",
              )}
            >
              {x(labels[d.state])} ·{" "}
              {d.state === "done" ? fileSize(d.bytes) : `${fileSize(d.received)} / ${fileSize(d.bytes)}`}
            </p>
          </div>
          {d.state === "active" && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={x([`Pause ${d.name}`, `Duraklat: ${d.name}`])}
              onClick={() => onAction(d.id, "pause")}
            >
              <PauseIcon />
            </Button>
          )}
          {(d.state === "paused" || d.state === "queued") && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={x([`Resume ${d.name}`, `Sürdür: ${d.name}`])}
              onClick={() => onAction(d.id, "resume")}
            >
              <PlayIcon />
            </Button>
          )}
          {d.state === "error" && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={x([`Retry ${d.name}`, `Yeniden dene: ${d.name}`])}
              onClick={() => onAction(d.id, "retry")}
            >
              <RotateCwIcon />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={
              d.state === "done"
                ? x([`Remove ${d.name}`, `Kaldır: ${d.name}`])
                : x([`Cancel ${d.name}`, `İptal et: ${d.name}`])
            }
            onClick={() => onAction(d.id, d.state === "done" ? "remove" : "cancel")}
          >
            <XIcon />
          </Button>
        </li>
      ))}
    </ul>
  )
}
export function ConnectionPanel({
  endpoints,
  onReconnect,
}: {
  endpoints: { id: string; name: string; detail?: string; state: ConnectionState; latency?: number }[]
  onReconnect: (id: string) => void
}) {
  const x = useText()
  const { number } = useLocale()
  return (
    <ul className="divide-separator divide-y">
      {endpoints.map((e) => (
        <li key={e.id}>
          <Item size="sm" className="px-0">
            <ItemContent>
              <ItemTitle>{e.name}</ItemTitle>
              <ItemDescription>
                {[
                  e.detail,
                  e.latency !== undefined &&
                    e.state === "online" &&
                    number(e.latency, { style: "unit", unit: "millisecond" }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <ConnectionStatus state={e.state} />
              {e.state !== "online" && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={e.state === "connecting"}
                  onClick={() => onReconnect(e.id)}
                >
                  {x(["Reconnect", "Yeniden bağlan"])}
                </Button>
              )}
            </ItemActions>
          </Item>
        </li>
      ))}
    </ul>
  )
}
/** Explains the reason before the operating system shows its own dialog. */
export function PermissionPrompt({
  title,
  reason,
  icon = <ShieldIcon />,
  onAllow,
  onDeny,
  className,
}: {
  title: L
  reason: L
  icon?: React.ReactNode
  onAllow: () => void
  onDeny: () => void
  className?: string
}) {
  const x = useText()
  const id = React.useId()
  return (
    <section
      role="group"
      aria-labelledby={id}
      className={cn(
        "bg-popover flex gap-3 rounded-lg border p-4 [&>svg]:mt-0.5 [&>svg]:size-4.5 [&>svg]:shrink-0",
        className,
      )}
    >
      {icon}
      <div>
        <Text id={id} variant="subheading" as="h2">
          {x(title)}
        </Text>
        <p className="text-muted-foreground mt-0.5 text-sm">{x(reason)}</p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={onAllow}>
            {x(["Allow", "İzin ver"])}
          </Button>
          <Button size="sm" variant="ghost" onClick={onDeny}>
            {x(["Not now", "Şimdi değil"])}
          </Button>
        </div>
      </div>
    </section>
  )
}
export function ErrorRecoveryPanel({
  title,
  description,
  details,
  onRetry,
  actions,
}: {
  title: L
  description: L
  details?: string
  onRetry?: () => void | Promise<void>
  actions?: React.ReactNode
}) {
  const x = useText()
  const t = useT()
  const [busy, setBusy] = React.useState(false)
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>{x(title)}</AlertTitle>
      <AlertDescription>
        <p>{x(description)}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {onRetry && (
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setBusy(true)
                void Promise.resolve(onRetry()).finally(() => setBusy(false))
              }}
            >
              {busy && <Spinner />}
              {t("common.retry")}
            </Button>
          )}
          {actions}
        </div>
        {details && (
          <details className="mt-2 w-full">
            <summary>{x(["Technical details", "Teknik ayrıntılar"])}</summary>
            <div className="bg-surface-recessed relative mt-1 rounded-md p-2">
              <CopyButton value={details} className="absolute end-1 top-1" />
              <pre className="text-foreground overflow-x-auto pe-8 font-mono text-xs whitespace-pre-wrap">
                {details}
              </pre>
            </div>
          </details>
        )}
      </AlertDescription>
    </Alert>
  )
}
export interface DiagnosticCheck {
  id: string
  label: L
  run: () => Promise<{ ok: boolean; detail?: L }>
}
type CheckState = "idle" | "running" | "ok" | "failed"
export function DiagnosticsPanel({ checks }: { checks: DiagnosticCheck[] }) {
  const x = useText()
  const [results, setResults] = React.useState<Record<string, { state: CheckState; detail?: L }>>({})
  const running = Object.values(results).some((r) => r.state === "running")
  async function runAll() {
    setResults(Object.fromEntries(checks.map((c) => [c.id, { state: "running" }])))
    await Promise.all(
      checks.map(async (c) => {
        const r = await c.run().catch(() => ({ ok: false, detail: undefined }))
        setResults((prev) => ({ ...prev, [c.id]: { state: r.ok ? "ok" : "failed", detail: r.detail } }))
      }),
    )
  }
  const icon = {
    idle: null,
    running: <Spinner />,
    ok: <CheckCircle2Icon className="text-success" />,
    failed: <CircleXIcon className="text-destructive" />,
  }
  const text: Record<CheckState, L> = {
    idle: ["Not run", "Çalıştırılmadı"],
    running: ["Running", "Çalışıyor"],
    ok: ["Passed", "Geçti"],
    failed: ["Failed", "Başarısız"],
  }
  return (
    <section>
      <div className="mb-2 flex items-center gap-2">
        <Button size="sm" disabled={running} onClick={() => void runAll()}>
          {x(["Run diagnostics", "Tanılamayı çalıştır"])}
        </Button>
      </div>
      <ul className="divide-separator divide-y border-y" aria-live="polite">
        {checks.map((c) => {
          const r = results[c.id] ?? { state: "idle" as const }
          return (
            <li key={c.id} className="flex items-center gap-3 py-2.5 text-sm [&_svg]:size-4">
              <span className="min-w-0 flex-1">
                {x(c.label)}
                {r.detail && <span className="text-muted-foreground block text-xs">{x(r.detail)}</span>}
              </span>
              {icon[r.state]}
              <Badge variant="outline">{x(text[r.state])}</Badge>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
