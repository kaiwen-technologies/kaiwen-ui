"use client"

import { useT, type RunStatus } from "@kaiwen/ui-core"
import { BrainIcon, ShieldAlertIcon, WrenchIcon } from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Button } from "../ui/button.tsx"
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../ui/trace.tsx"
import { StatusIcon } from "./status.tsx"

const text = (value: unknown) => (typeof value === "string" ? value : JSON.stringify(value, null, 2))

function Payload({ label, value, error }: { label: string; value: unknown; error?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-subtle-foreground text-xs">{label}</span>
      {React.isValidElement(value) ? (
        value
      ) : (
        <pre
          tabIndex={0}
          className={cn(
            "bg-surface-recessed max-h-60 overflow-auto rounded-md border p-2 font-mono text-xs whitespace-pre-wrap",
            error && "text-destructive",
          )}
        >
          {text(value)}
        </pre>
      )}
    </div>
  )
}
export interface ToolCallProps {
  name: string
  status: RunStatus
  input?: unknown
  /** Text, JSON-serializable data or an element. */
  output?: unknown
  defaultOpen?: boolean
  className?: string
  children?: React.ReactNode
}
export function ToolCall({ name, status, input, output, defaultOpen, className, children }: ToolCallProps) {
  const t = useT()
  return (
    <TraceCollapsible
      data-slot="tool-call"
      data-status={status}
      defaultOpen={defaultOpen}
      className={className}
    >
      <TraceCollapsibleTrigger>
        <TraceLine
          status={status === "running" || status === "error" || status === "pending" ? status : undefined}
        >
          <TraceIcon>
            <WrenchIcon />
          </TraceIcon>
          <TraceTitle className="font-mono text-xs">{name}</TraceTitle>
          <StatusIcon status={status} />
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="flex flex-col gap-2">
        {input !== undefined && <Payload label={t("ai.toolInput")} value={input} />}
        {output !== undefined && <ToolResult output={output} error={status === "error"} />}
        {children}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}
export function ToolResult({ output, error }: { output: unknown; error?: boolean }) {
  const t = useT()
  return <Payload label={t(error ? "common.error" : "ai.toolOutput")} value={output} error={error} />
}

export interface PlanStep {
  id: string
  title: string
  status: RunStatus
}
export function ExecutionPlan({
  steps,
  title,
  className,
  ...props
}: { steps: PlanStep[]; title?: string } & Omit<React.ComponentProps<"section">, "children">) {
  const t = useT()
  const id = React.useId()
  const done = steps.filter((s) => s.status === "success").length
  return (
    <section
      data-slot="execution-plan"
      aria-labelledby={id}
      className={cn("flex w-full min-w-0 flex-col gap-2 rounded-lg border p-3", className)}
      {...props}
    >
      <header className="flex items-baseline justify-between gap-2">
        <h3 id={id} className="text-sm font-medium">
          {title ?? t("ai.plan")}
        </h3>
        <span className="text-muted-foreground text-xs tabular-nums">
          {t("ai.planProgress", { done, total: steps.length })}
        </span>
      </header>
      <ol className="flex flex-col gap-1.5">
        {steps.map((s) => (
          <li
            key={s.id}
            aria-current={s.status === "running" ? "step" : undefined}
            className="flex items-start gap-2 text-sm"
          >
            <StatusIcon status={s.status} className="mt-0.5" />
            <span
              className={cn(
                "min-w-0",
                (s.status === "success" || s.status === "cancelled") && "text-muted-foreground",
                s.status === "cancelled" && "line-through",
              )}
            >
              {s.title}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export interface ApprovalRequestProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  description: React.ReactNode
  /** Once set, the buttons are replaced by the outcome. */
  decision?: "approved" | "denied"
  onApprove?: () => void
  onDeny?: () => void
  approveLabel?: string
  destructive?: boolean
}
export function ApprovalRequest({
  title,
  description,
  decision,
  onApprove,
  onDeny,
  approveLabel,
  destructive,
  className,
  children,
  ...props
}: ApprovalRequestProps) {
  const t = useT()
  const id = React.useId()
  return (
    <section
      data-slot="approval-request"
      data-decision={decision}
      aria-labelledby={id}
      className={cn("bg-surface flex w-full flex-col gap-3 rounded-lg border p-3", className)}
      {...props}
    >
      <div className="flex gap-2">
        <ShieldAlertIcon className="text-warning mt-0.5 size-4 shrink-0" aria-hidden />
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <p id={id} className="font-medium">
            {title ?? t("ai.approvalTitle")}
          </p>
          <div className="text-muted-foreground">{description}</div>
        </div>
      </div>
      {children}
      {decision ? (
        <p role="status" className="flex items-center gap-2 text-sm">
          <StatusIcon status={decision === "approved" ? "success" : "cancelled"} label={false} />
          {t(`ai.${decision}`)}
        </p>
      ) : (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onDeny}>
            {t("ai.deny")}
          </Button>
          <Button variant={destructive ? "destructive" : "default"} onClick={onApprove}>
            {approveLabel ?? t("ai.approve")}
          </Button>
        </div>
      )}
    </section>
  )
}

/** Displays a reasoning summary supplied by the model. It never derives one. */
export function ReasoningSummary({
  children,
  streaming,
  className,
}: {
  children: React.ReactNode
  streaming?: boolean
  className?: string
}) {
  const t = useT()
  return (
    <TraceCollapsible data-slot="reasoning-summary" className={className}>
      <TraceCollapsibleTrigger>
        <TraceLine status={streaming ? "running" : undefined}>
          <TraceIcon>
            <BrainIcon />
          </TraceIcon>
          <TraceTitle>{t("ai.reasoning")}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="text-sm leading-(--k-leading-content)">
        {children}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}
