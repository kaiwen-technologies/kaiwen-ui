"use client"

import { useLocale, useT, type AgentNode, type RunStatus } from "@kaiwen/ui-core"
import { ChevronRightIcon } from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Button } from "../ui/button.tsx"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible.tsx"
import { Progress } from "../ui/progress.tsx"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceLine,
  TraceTitle,
} from "../ui/trace.tsx"
import { StatusIcon } from "./status.tsx"

const traceStatus = (s: RunStatus) => (s === "running" || s === "error" || s === "pending" ? s : undefined)

export interface AgentEvent {
  id: string
  title: string
  status: RunStatus
  /** Epoch milliseconds. */
  at?: number
  detail?: React.ReactNode
}

/** Chronological agent activity. Items with detail expand in place. */
export function AgentTimeline({
  events,
  className,
  ...props
}: { events: AgentEvent[] } & React.ComponentProps<"div">) {
  const { time } = useLocale()
  return (
    <Trace data-slot="agent-timeline" className={className} {...props}>
      {events.map((e) => {
        const line = (
          <TraceLine status={traceStatus(e.status)}>
            <StatusIcon status={e.status} />
            <TraceTitle>{e.title}</TraceTitle>
            {e.at !== undefined && (
              <TraceDescription className="text-subtle-foreground text-xs">{time(e.at)}</TraceDescription>
            )}
          </TraceLine>
        )
        return e.detail ? (
          <TraceCollapsible key={e.id}>
            <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
            <TraceCollapsibleContent className="text-sm">{e.detail}</TraceCollapsibleContent>
          </TraceCollapsible>
        ) : (
          <div key={e.id}>{line}</div>
        )
      })}
    </Trace>
  )
}
/** Compact, latest-first view of the same events. */
export function AgentActivity({
  events,
  limit = 5,
  ...props
}: { events: AgentEvent[]; limit?: number } & Omit<React.ComponentProps<"div">, "children">) {
  return <AgentTimeline events={events.slice(-limit).reverse()} {...props} />
}

function AgentTreeNode({
  node,
  selected,
  onSelect,
}: {
  node: AgentNode
  selected?: string
  onSelect?: (id: string) => void
}) {
  const t = useT()
  const [open, setOpen] = React.useState(true)
  const parent = !!node.children?.length
  const row = (
    <div
      data-selected={selected === node.id || undefined}
      className={cn(
        "data-selected:bg-surface-selected flex min-w-0 items-center rounded-md pe-2 transition-colors",
        onSelect && "not-data-selected:hover:bg-surface-hover",
      )}
    >
      {parent ? (
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground hover:text-foreground me-1 hover:bg-transparent aria-expanded:bg-transparent"
            aria-label={`${t(open ? "common.collapse" : "common.expand")}: ${node.name}`}
          >
            <ChevronRightIcon
              className={cn("transition-transform rtl:-scale-x-100", open && "rotate-90 rtl:rotate-90")}
            />
          </Button>
        </CollapsibleTrigger>
      ) : (
        <span className="me-1 w-(--k-control-xs) shrink-0" />
      )}
      <button
        type="button"
        disabled={!onSelect}
        aria-pressed={onSelect ? selected === node.id : undefined}
        onClick={() => onSelect?.(node.id)}
        className="focus-visible:ring-ring flex min-h-[calc(var(--k-sidebar-row)+0.25rem)] min-w-0 flex-1 items-center gap-2 rounded-md text-start text-sm outline-none focus-visible:ring-2"
      >
        <StatusIcon status={node.status} label={false} />
        <span className={cn("min-w-0 truncate", parent && "font-medium")}>{node.name}</span>
        {node.detail && (
          <span className="text-muted-foreground min-w-0 flex-1 basis-0 truncate text-xs">{node.detail}</span>
        )}
        <span className="text-muted-foreground ms-auto shrink-0 ps-2 text-xs">
          {t(`status.${node.status}`)}
        </span>
      </button>
    </div>
  )
  if (!parent) return <li>{row}</li>
  return (
    <li>
      <Collapsible open={open} onOpenChange={setOpen}>
        {row}
        <CollapsibleContent>
          {/* The line runs under the arrow of the parent. */}
          <ul className="ms-[calc(var(--k-control-xs)/2)] mt-0.5 flex flex-col gap-0.5 border-s ps-1.5">
            {node.children!.map((c) => (
              <AgentTreeNode key={c.id} node={c} selected={selected} onSelect={onSelect} />
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}
export function AgentTree({
  agents,
  selected,
  onSelect,
  className,
  ...props
}: { agents: AgentNode[]; selected?: string; onSelect?: (id: string) => void } & Omit<
  React.ComponentProps<"ul">,
  "onSelect"
>) {
  const t = useT()
  return (
    <ul
      data-slot="agent-tree"
      aria-label={t("ai.agents")}
      className={cn("flex flex-col gap-0.5", className)}
      {...props}
    >
      {agents.map((a) => (
        <AgentTreeNode key={a.id} node={a} selected={selected} onSelect={onSelect} />
      ))}
    </ul>
  )
}

const flatten = (nodes: AgentNode[]): AgentNode[] => nodes.flatMap((n) => [n, ...flatten(n.children ?? [])])
const statusOrder: RunStatus[] = ["running", "waiting", "error", "pending", "success", "cancelled", "idle"]

/** Counts agents per status across the whole tree. */
export function MultiAgentStatus({
  agents,
  className,
  ...props
}: { agents: AgentNode[] } & React.ComponentProps<"div">) {
  const t = useT()
  const all = flatten(agents)
  return (
    <div
      data-slot="multi-agent-status"
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm", className)}
      {...props}
    >
      {statusOrder.map((s) => {
        const count = all.filter((a) => a.status === s).length
        return count ? (
          <span key={s} className="flex items-center gap-1.5">
            <StatusIcon status={s} label={false} />
            <span className="tabular-nums">{count}</span>
            <span className="text-muted-foreground">{t(`status.${s}`)}</span>
          </span>
        ) : null
      })}
    </div>
  )
}

export function TaskProgress({
  label,
  value,
  max = 100,
  status = "running",
  className,
  ...props
}: { label: string; value: number; max?: number; status?: RunStatus } & Omit<
  React.ComponentProps<"div">,
  "children"
>) {
  const { percent } = useLocale()
  const ratio = max > 0 ? Math.min(1, value / max) : 0
  return (
    <div
      data-slot="task-progress"
      className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}
      {...props}
    >
      <div className="flex items-center gap-2 text-sm">
        <StatusIcon status={status} />
        <span className="min-w-0 truncate">{label}</span>
        <span className="text-muted-foreground ms-auto tabular-nums">{percent(ratio)}</span>
      </div>
      <Progress value={ratio * 100} aria-label={label} />
    </div>
  )
}
