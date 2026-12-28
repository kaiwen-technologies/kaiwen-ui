"use client"

import {
  Badge,
  Button,
  cn,
  DataTablePagination,
  DataTableToolbar,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from "@kaiwen-ui/web"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "@kaiwen-ui/web/chart"
import { useLocale } from "@kaiwen-ui/core"
import { SearchHighlight } from "@kaiwen-ui/desktop"
import { ArrowDownRightIcon, ArrowUpRightIcon, InboxIcon } from "lucide-react"
import * as React from "react"
import { useText, type L } from "../text.ts"
import { FilterForm, SearchForm, type FilterSpec } from "./forms.tsx"

export { DataTablePagination, DataTableToolbar }
export function FilterToolbar({
  query,
  onQueryChange,
  filters = [],
  value,
  onValueChange,
  actions,
  placeholder,
}: {
  query: string
  onQueryChange: (q: string) => void
  filters?: FilterSpec[]
  value: Record<string, string>
  onValueChange: (v: Record<string, string>) => void
  actions?: React.ReactNode
  placeholder?: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchForm
        value={query}
        onValueChange={onQueryChange}
        placeholder={placeholder}
        className="w-full sm:w-60"
      />
      {filters.length > 0 && <FilterForm filters={filters} value={value} onValueChange={onValueChange} />}
      {actions && <div className="ms-auto flex items-center gap-2">{actions}</div>}
    </div>
  )
}
export interface Metric {
  id: string
  label: L
  value: string
  change?: number
  /** Whether an increase is good news. */ upIsGood?: boolean
}
/** Figures in one bordered row, not a wall of cards. */
export function StatisticsRow({ metrics, className }: { metrics: Metric[]; className?: string }) {
  const x = useText()
  const { percent } = useLocale()
  return (
    <dl
      className={cn(
        // Cells draw their own lines, so a row that is not full leaves no gray gap.
        "grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] overflow-hidden rounded-lg border",
        className,
      )}
    >
      {metrics.map((m) => {
        const good = m.change !== undefined && m.change >= 0 === (m.upIsGood ?? true)
        return (
          <div key={m.id} className="-ms-px -mt-px flex flex-col gap-0.5 border-s border-t p-3.5">
            <dt className="text-muted-foreground text-xs">{x(m.label)}</dt>
            <dd className="flex items-baseline gap-2">
              <span className="text-xl font-medium tabular-nums">{m.value}</span>
              {!!m.change && (
                <span
                  className={cn(
                    "flex items-center text-xs tabular-nums",
                    good ? "text-success" : "text-destructive",
                  )}
                >
                  {m.change > 0 ? (
                    <ArrowUpRightIcon className="size-3" />
                  ) : (
                    <ArrowDownRightIcon className="size-3" />
                  )}
                  {percent(Math.abs(m.change), { maximumFractionDigits: 1 })}
                </span>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
export function MetricGroup({ title, metrics }: { title: L; metrics: Metric[] }) {
  const x = useText()
  return (
    <section>
      <Text variant="subheading" as="h2" className="mb-2">
        {x(title)}
      </Text>
      <StatisticsRow metrics={metrics} />
    </section>
  )
}
export interface ChartPanelProps {
  title: L
  description?: L
  data: Record<string, string | number>[]
  index: string
  series: { key: string; label: L; color?: string }[]
  type?: "area" | "bar" | "line"
  height?: number
  actions?: React.ReactNode
}
export function ChartPanel({
  title,
  description,
  data,
  index,
  series,
  type = "area",
  height = 200,
  actions,
}: ChartPanelProps) {
  const x = useText()
  const { number, locale } = useLocale()
  const id = React.useId()
  const config = Object.fromEntries(
    series.map((s, i) => [s.key, { label: x(s.label), color: s.color ?? `var(--chart-${(i % 5) + 1})` }]),
  )
  const shared = { data, margin: { left: 0, right: 8, top: 8 } }
  const axes = (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey={index} tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
      <YAxis
        width={42}
        tickLine={false}
        axisLine={false}
        tickFormatter={(v: number) => new Intl.NumberFormat(locale, { notation: "compact" }).format(v)}
      />
      <ChartTooltip isAnimationActive={false} content={<ChartTooltipContent />} />
    </>
  )
  return (
    <section aria-labelledby={id}>
      <div className="mb-2 flex items-start gap-3">
        <div className="flex-1">
          <Text id={id} variant="subheading" as="h2">
            {x(title)}
          </Text>
          {description && <p className="text-muted-foreground text-xs">{x(description)}</p>}
        </div>
        {actions}
      </div>
      <ChartContainer config={config} className="aspect-auto w-full" style={{ height }}>
        {type === "bar" ? (
          <BarChart {...shared}>
            {axes}
            {series.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                fill={`var(--color-${s.key})`}
                radius={2}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        ) : type === "line" ? (
          <LineChart {...shared}>
            {axes}
            {series.map((s) => (
              <Line
                key={s.key}
                dataKey={s.key}
                stroke={`var(--color-${s.key})`}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        ) : (
          <AreaChart {...shared}>
            {axes}
            {series.map((s) => (
              <Area
                key={s.key}
                dataKey={s.key}
                stroke={`var(--color-${s.key})`}
                fill={`var(--color-${s.key})`}
                fillOpacity={0.12}
                strokeWidth={1.5}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        )}
      </ChartContainer>
      <details className="mt-1 text-xs">
        <summary className="text-muted-foreground w-fit">
          {x(["Show as table", "Tablo olarak göster"])}
        </summary>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead />
              {series.map((s) => (
                <TableHead key={s.key} className="text-end">
                  {x(s.label)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((d) => (
              <TableRow key={String(d[index])}>
                <TableCell>{d[index]}</TableCell>
                {series.map((s) => (
                  <TableCell key={s.key} className="text-end tabular-nums">
                    {number(Number(d[s.key]))}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </details>
    </section>
  )
}
export interface Activity {
  id: string
  actor: string
  text: L
  at: number
  icon?: React.ReactNode
}
export function ActivityFeed({ items, now }: { items: Activity[]; now: number }) {
  const x = useText()
  const { relativeTime, date } = useLocale()
  return (
    <ol className="relative">
      {items.map((i) => (
        <li key={i.id} className="flex gap-2.5 py-1.5 text-sm">
          <span className="bg-muted text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-2xs [&_svg]:size-3.5">
            {i.icon ?? i.actor[0]}
          </span>
          <p className="min-w-0 flex-1 pt-0.5">
            <span className="font-medium">{i.actor}</span> {x(i.text)}
          </p>
          <time
            dateTime={new Date(i.at).toISOString()}
            title={date(i.at, { dateStyle: "long", timeStyle: "short" })}
            className="text-subtle-foreground shrink-0 pt-0.5 text-xs"
          >
            {relativeTime(i.at, now)}
          </time>
        </li>
      ))}
    </ol>
  )
}
export interface AuditEntry {
  id: string
  at: number
  actor: string
  action: string
  target: string
  result: "ok" | "denied"
}
export function AuditLog({ entries }: { entries: AuditEntry[] }) {
  const x = useText()
  const { date } = useLocale()
  return (
    <Table aria-label={x(["Audit log", "Denetim kaydı"])}>
      <TableHeader>
        <TableRow>
          {(
            [
              ["Time", "Zaman"],
              ["Actor", "Kişi"],
              ["Action", "Eylem"],
              ["Target", "Hedef"],
              ["Result", "Sonuç"],
            ] as L[]
          ).map((h) => (
            <TableHead key={h[0]}>{x(h)}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((e) => (
          <TableRow key={e.id}>
            <TableCell className="whitespace-nowrap tabular-nums">
              {date(e.at, { dateStyle: "short", timeStyle: "medium" })}
            </TableCell>
            <TableCell>{e.actor}</TableCell>
            <TableCell className="font-mono text-xs">{e.action}</TableCell>
            <TableCell>{e.target}</TableCell>
            <TableCell>
              <Badge variant={e.result === "ok" ? "outline" : "destructive"}>
                {x(e.result === "ok" ? ["Allowed", "İzin verildi"] : ["Denied", "Reddedildi"])}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
export interface SearchHit {
  id: string
  title: string
  excerpt: string
  path?: string
  icon?: React.ReactNode
}
export function SearchResults({
  hits,
  query,
  onOpen,
}: {
  hits: SearchHit[]
  query: string
  onOpen: (id: string) => void
}) {
  const x = useText()
  if (!hits.length)
    return (
      <EmptyStatePanel
        title={["No results", "Sonuç yok"]}
        description={["Try fewer or different words.", "Daha az ya da farklı kelimeler deneyin."]}
      />
    )
  return (
    <>
      <p role="status" className="text-muted-foreground px-2 pb-1 text-xs">
        {x([`${hits.length} results`, `${hits.length} sonuç`])}
      </p>
      <ul>
        {hits.map((h) => (
          <li key={h.id}>
            <button
              type="button"
              onClick={() => onOpen(h.id)}
              className="hover:bg-accent focus-visible:ring-ring flex w-full gap-2.5 rounded-md p-2 text-start outline-none focus-visible:ring-2 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0"
            >
              {h.icon}
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">
                  <SearchHighlight text={h.title} query={query} />
                </span>
                <span className="text-muted-foreground line-clamp-2 text-xs">
                  <SearchHighlight text={h.excerpt} query={query} />
                </span>
                {h.path && <span className="text-subtle-foreground text-2xs">{h.path}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
export function EmptyStatePanel({
  title,
  description,
  icon = <InboxIcon />,
  action,
  className,
}: {
  title: L
  description?: L
  icon?: React.ReactNode
  action?: { label: L; onSelect: () => void }
  className?: string
}) {
  const x = useText()
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{x(title)}</EmptyTitle>
        {description && <EmptyDescription>{x(description)}</EmptyDescription>}
      </EmptyHeader>
      {action && (
        <EmptyContent>
          <Button size="sm" onClick={action.onSelect}>
            {x(action.label)}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  )
}
