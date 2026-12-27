"use client"

import { useLocale } from "@kaiwen/ui-core"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Progress } from "../ui/progress.tsx"

export interface Usage {
  input: number
  output: number
  cached?: number
}
export function TokenUsage({ usage, className, ...props }: { usage: Usage } & React.ComponentProps<"dl">) {
  const { t, number } = useLocale()
  const rows = [
    ["ai.tokensIn", usage.input],
    ["ai.tokensOut", usage.output],
    ["ai.tokensCached", usage.cached],
  ] as const
  return (
    <dl
      data-slot="token-usage"
      className={cn("grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm", className)}
      {...props}
    >
      {rows.map(
        ([key, value]) =>
          value !== undefined && (
            <React.Fragment key={key}>
              <dt className="text-muted-foreground">{t(key)}</dt>
              <dd className="text-end tabular-nums">{number(value)}</dd>
            </React.Fragment>
          ),
      )}
    </dl>
  )
}

export function ContextUsage({
  used,
  total,
  className,
  ...props
}: { used: number; total: number } & React.ComponentProps<"div">) {
  const { t, number, percent } = useLocale()
  const ratio = total > 0 ? Math.min(1, used / total) : 0
  const compact = { notation: "compact", maximumFractionDigits: 1 } as const
  return (
    <div data-slot="context-usage" className={cn("flex min-w-40 flex-col gap-1.5", className)} {...props}>
      <div className="flex justify-between gap-4 text-xs">
        <span className="text-muted-foreground">{t("ai.context")}</span>
        <span className={cn("tabular-nums", ratio >= 0.9 && "text-destructive font-medium")}>
          {number(used, compact)} / {number(total, compact)} · {percent(ratio)}
        </span>
      </div>
      <Progress value={ratio * 100} aria-label={t("ai.context")} />
    </div>
  )
}

export function CostIndicator({
  amount,
  currency = "USD",
  className,
  ...props
}: { amount: number; currency?: string } & React.ComponentProps<"span">) {
  const { t, currency: format } = useLocale()
  return (
    <span data-slot="cost-indicator" className={cn("inline-flex gap-1.5 text-xs", className)} {...props}>
      <span className="text-muted-foreground">{t("ai.cost")}</span>
      <span className="tabular-nums">
        {format(amount, currency, { maximumFractionDigits: amount !== 0 && Math.abs(amount) < 0.1 ? 4 : 2 })}
      </span>
    </span>
  )
}
