"use client"

import { useT, type ConnectionState, type RunStatus } from "@kaiwen-ui/core"
import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleIcon,
  CircleSlashIcon,
  CircleXIcon,
  HandIcon,
  LoaderCircleIcon,
  WifiIcon,
  WifiOffIcon,
} from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"

const statusIcon = {
  idle: [CircleIcon, "text-muted-foreground"],
  pending: [CircleDashedIcon, "text-muted-foreground"],
  running: [LoaderCircleIcon, "text-info animate-spin"],
  waiting: [HandIcon, "text-warning"],
  success: [CircleCheckIcon, "text-success"],
  error: [CircleXIcon, "text-destructive"],
  cancelled: [CircleSlashIcon, "text-muted-foreground"],
} as const satisfies Record<RunStatus, readonly [React.ComponentType<{ className?: string }>, string]>

/** Status glyph. Each state has its own shape, so meaning never depends on color alone. */
export function StatusIcon({
  status,
  className,
  label = true,
}: {
  status: RunStatus
  className?: string
  label?: boolean
}) {
  const t = useT()
  const [Icon, tone] = statusIcon[status]
  return (
    <span
      role={label ? "img" : undefined}
      aria-hidden={!label}
      aria-label={label ? t(`status.${status}`) : undefined}
      className={cn("inline-flex size-3.5 shrink-0", className)}
    >
      <Icon className={cn("size-full", tone)} />
    </span>
  )
}

export function AgentStatus({
  status,
  name,
  detail,
  className,
  ...props
}: { status: RunStatus; name?: string; detail?: string } & React.ComponentProps<"div">) {
  const t = useT()
  return (
    <div
      data-slot="agent-status"
      data-status={status}
      role="status"
      className={cn("flex min-w-0 items-center gap-2 text-sm", className)}
      {...props}
    >
      <StatusIcon status={status} label={false} />
      {name && <span className="truncate font-medium">{name}</span>}
      <span className="text-muted-foreground truncate">{detail ?? t(`status.${status}`)}</span>
    </div>
  )
}

export function ConnectionStatus({
  state,
  className,
  ...props
}: { state: ConnectionState } & React.ComponentProps<"span">) {
  const t = useT()
  const Icon = state === "online" ? WifiIcon : state === "offline" ? WifiOffIcon : LoaderCircleIcon
  return (
    <span
      data-slot="connection-status"
      data-state={state}
      role="status"
      className={cn(
        "text-muted-foreground inline-flex items-center gap-1.5 text-xs",
        state === "offline" && "text-destructive",
        className,
      )}
      {...props}
    >
      <Icon className={cn("size-3.5", state === "connecting" && "animate-spin")} />
      {t(`connection.${state}`)}
    </span>
  )
}
