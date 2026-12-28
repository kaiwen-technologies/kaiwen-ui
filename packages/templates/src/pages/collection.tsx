"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  DataTable,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ScrollArea,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
  ToggleGroup,
  ToggleGroupItem,
  type ColumnDef,
} from "@kaiwen-ui/web"
import { useLocale, useT } from "@kaiwen-ui/core"
import { PropertyGrid } from "@kaiwen-ui/desktop"
import { EllipsisIcon, LayoutGridIcon, ListIcon, PlusIcon, TableIcon } from "lucide-react"
import * as React from "react"
import { EmptyStatePanel, FilterToolbar, StatisticsRow, type Metric } from "../blocks/data.tsx"
import { SchemaForm, type FilterSpec, type FormFieldSpec } from "../blocks/forms.tsx"
import { ErrorRecoveryPanel } from "../blocks/system.tsx"
import { DashboardLayout } from "../layouts.tsx"
import { NOW } from "../data.ts"
import { useText, type L } from "../text.ts"

export type Cell = string | number | boolean | undefined
export type Row = { id: string } & Record<string, Cell>
export interface ColumnSpec {
  key: string
  label: L
  /** How to show the value. */ type?:
    "text" | "number" | "bytes" | "duration" | "date" | "ago" | "percent" | "currency" | "badge" | "code"
  /** Labels and tones for badges. */ values?: Record<
    string,
    { label: L; tone?: "destructive" | "outline" | "secondary" }
  >
}
export interface RowAction {
  id: string
  label: L
  destructive?: boolean
  confirm?: L
  /** Returns the changed row, null to remove it, or undefined for actions handled elsewhere. */ run?: (
    row: Row,
  ) => Row | null | undefined
  when?: (row: Row) => boolean
}
export interface CollectionSpec {
  title: L
  description?: L
  columns: ColumnSpec[]
  rows: Row[]
  /** Column shown as the title in cards, lists and details. */
  primary?: string
  secondary?: string
  icon?: React.ReactNode
  filters?: string[]
  actions?: RowAction[]
  create?: {
    label: L
    fields: FormFieldSpec[]
    row: (values: Record<string, string | boolean>) => Record<string, Cell>
  }
  metrics?: Metric[]
  views?: ("table" | "list" | "grid")[]
  detail?: (row: Row) => React.ReactNode
}

function useCellText() {
  const x = useText()
  const l = useLocale()
  return (c: ColumnSpec, v: Cell): string => {
    if (v === undefined || v === "") return "–"
    if (c.values?.[String(v)]) return x(c.values[String(v)].label)
    if (typeof v === "boolean") return x(v ? ["Yes", "Evet"] : ["No", "Hayır"])
    if (typeof v === "string") return v
    switch (c.type) {
      case "bytes":
        return l.fileSize(v)
      case "duration":
        return v < 60
          ? l.number(v, { style: "unit", unit: "second", maximumFractionDigits: 1 })
          : l.number(v / 60, { style: "unit", unit: "minute", maximumFractionDigits: 1 })
      case "date":
        return l.date(v, { dateStyle: "medium" })
      case "ago":
        return l.relativeTime(v, NOW)
      case "percent":
        return l.percent(v)
      case "currency":
        return l.currency(v, "USD")
      default:
        return l.number(v)
    }
  }
}
/**
 * Lists of anything: users, files, models, releases. Search, filters, three views, details, creation, confirmation
 * and the loading, empty and error states come from the specification.
 */
export function CollectionPage({
  spec,
  state = "ready",
  onRetry,
}: {
  spec: CollectionSpec
  state?: "ready" | "loading" | "error"
  onRetry?: () => void
}) {
  const x = useText()
  const t = useT()
  const { lower } = useLocale()
  const cell = useCellText()
  const views = spec.views ?? ["table"]
  const [rows, setRows] = React.useState(spec.rows)
  const [view, setView] = React.useState(views[0]!)
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<Record<string, string>>({})
  const [open, setOpen] = React.useState<string>()
  const [creating, setCreating] = React.useState(false)
  const [confirm, setConfirm] = React.useState<{ row: Row; action: RowAction }>()
  const [notice, setNotice] = React.useState("")
  const primary = spec.columns.find((c) => c.key === (spec.primary ?? spec.columns[0]!.key))!
  const secondary = spec.columns.find((c) => c.key === spec.secondary)
  const current = rows.find((r) => r.id === open)

  const filters: FilterSpec[] = (spec.filters ?? []).map((key) => {
    const c = spec.columns.find((o) => o.key === key)!
    return {
      id: key,
      label: c.label,
      options: [...new Set(rows.map((r) => String(r[key])))].map((v) => ({
        value: v,
        label: cell(c, typeof rows[0]?.[key] === "boolean" ? v === "true" : v),
      })),
    }
  })
  const shown = rows.filter(
    (r) =>
      Object.entries(filter).every(([k, v]) => String(r[k]) === v) &&
      lower(spec.columns.map((c) => cell(c, r[c.key])).join(" ")).includes(lower(query)),
  )
  const perform = (row: Row, action: RowAction) => {
    const next = action.run?.(row)
    if (next === null) {
      setRows((list) => list.filter((r) => r.id !== row.id))
      if (open === row.id) setOpen(undefined)
    } else if (next) setRows((list) => list.map((r) => (r.id === row.id ? next : r)))
    setNotice(`${x(action.label)}: ${cell(primary, row[primary.key])}`)
  }
  const request = (row: Row, action: RowAction) =>
    action.confirm ? setConfirm({ row, action }) : perform(row, action)
  const render = (c: ColumnSpec, r: Row) => {
    const value = cell(c, r[c.key])
    return c.type === "badge" ? (
      <Badge variant={c.values?.[String(r[c.key])]?.tone ?? "outline"}>{value}</Badge>
    ) : c.type === "code" ? (
      <code className="font-mono text-xs">{value}</code>
    ) : c.type && c.type !== "text" ? (
      <span className="tabular-nums">{value}</span>
    ) : (
      value
    )
  }
  const menu = (row: Row) => {
    const list = spec.actions?.filter((a) => a.when?.(row) ?? true) ?? []
    return (
      list.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton
              tooltip={false}
              size="xs"
              label={`${t("common.actions")}: ${cell(primary, row[primary.key])}`}
              onClick={(e) => e.stopPropagation()}
            >
              <EllipsisIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            {list.map((a) => (
              <DropdownMenuItem
                key={a.id}
                variant={a.destructive ? "destructive" : "default"}
                onSelect={() => request(row, a)}
              >
                {x(a.label)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    )
  }
  const columns: ColumnDef<Row>[] = [
    ...spec.columns.map((c): ColumnDef<Row> => ({
      id: c.key,
      header: x(c.label),
      accessorFn: (r) => r[c.key],
      cell: ({ row: { original: r } }) =>
        c === primary ? (
          <button
            type="button"
            className="focus-visible:ring-ring rounded-xs text-start font-medium outline-none hover:underline focus-visible:ring-2"
            onClick={() => setOpen(r.id)}
          >
            {render(c, r)}
          </button>
        ) : (
          render(c, r)
        ),
    })),
    ...(spec.actions
      ? [
          {
            id: "actions",
            size: 40,
            enableSorting: false,
            enableHiding: false,
            header: () => <span className="sr-only">{t("common.actions")}</span>,
            cell: ({ row }) => menu(row.original),
          } satisfies ColumnDef<Row>,
        ]
      : []),
  ]
  const viewIcons = { table: <TableIcon />, list: <ListIcon />, grid: <LayoutGridIcon /> }
  const viewNames: Record<string, L> = {
    table: ["Table", "Tablo"],
    list: ["List", "Liste"],
    grid: ["Grid", "Izgara"],
  }
  return (
    <DashboardLayout
      title={x(spec.title)}
      description={spec.description && x(spec.description)}
      actions={
        spec.create && (
          <Button size="sm" onClick={() => setCreating(true)}>
            <PlusIcon />
            {x(spec.create.label)}
          </Button>
        )
      }
    >
      {spec.metrics && <StatisticsRow metrics={spec.metrics} />}
      <FilterToolbar
        query={query}
        onQueryChange={setQuery}
        filters={filters}
        value={filter}
        onValueChange={setFilter}
        actions={
          views.length > 1 && (
            <ToggleGroup
              type="single"
              size="sm"
              variant="outline"
              aria-label={x(["View", "Görünüm"])}
              value={view}
              onValueChange={(v) => v && setView(v as typeof view)}
            >
              {views.map((v) => (
                <ToggleGroupItem key={v} value={v} aria-label={x(viewNames[v]!)}>
                  {viewIcons[v]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )
        }
      />
      <span role="status" className="sr-only">
        {notice}
      </span>
      {state === "loading" ? (
        <div aria-busy className="grid gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-9" />
          ))}
        </div>
      ) : state === "error" ? (
        <ErrorRecoveryPanel
          title={["This list could not be loaded", "Liste yüklenemedi"]}
          description={["Check your connection and try again.", "Bağlantınızı kontrol edip yeniden deneyin."]}
          onRetry={onRetry}
        />
      ) : !shown.length ? (
        <EmptyStatePanel
          title={rows.length ? ["Nothing matches", "Eşleşen yok"] : ["Nothing here yet", "Henüz bir şey yok"]}
          description={
            rows.length
              ? ["Change the search or clear the filters.", "Aramayı değiştirin ya da filtreleri temizleyin."]
              : undefined
          }
          action={
            rows.length
              ? {
                  label: ["Clear filters", "Filtreleri temizle"],
                  onSelect: () => {
                    setQuery("")
                    setFilter({})
                  },
                }
              : undefined
          }
        />
      ) : view === "table" ? (
        <DataTable
          label={x(spec.title)}
          columns={columns}
          data={shown}
          getRowId={(r) => r.id}
          searchable={false}
        />
      ) : (
        <ul
          className={
            view === "grid"
              ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
              : "divide-separator divide-y border-y"
          }
        >
          {shown.map((r) => (
            <li key={r.id}>
              <Item
                size="sm"
                variant={view === "grid" ? "outline" : "default"}
                className="relative h-full items-start"
              >
                {spec.icon && <ItemMedia variant="icon">{spec.icon}</ItemMedia>}
                <ItemContent className="min-w-0">
                  <ItemTitle>
                    <button
                      type="button"
                      onClick={() => setOpen(r.id)}
                      className="focus-visible:after:ring-ring outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2"
                    >
                      {cell(primary, r[primary.key])}
                    </button>
                  </ItemTitle>
                  {secondary && <ItemDescription>{cell(secondary, r[secondary.key])}</ItemDescription>}
                  <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {spec.columns
                      .filter((c) => c !== primary && c !== secondary)
                      .slice(0, 3)
                      .map((c) => (
                        <span key={c.key}>{render(c, r)}</span>
                      ))}
                  </div>
                </ItemContent>
                <ItemActions className="relative">{menu(r)}</ItemActions>
              </Item>
            </li>
          ))}
        </ul>
      )}
      <Sheet open={!!current} onOpenChange={(o) => !o && setOpen(undefined)}>
        <SheetContent>
          {current && (
            <>
              <SheetHeader>
                <SheetTitle>{cell(primary, current[primary.key])}</SheetTitle>
                <SheetDescription>
                  {secondary ? cell(secondary, current[secondary.key]) : x(spec.title)}
                </SheetDescription>
              </SheetHeader>
              <ScrollArea className="min-h-0 flex-1">
                <div className="px-4 pb-4">
                  {spec.detail?.(current)}
                  <PropertyGrid
                    rows={spec.columns
                      .filter((c) => c !== primary)
                      .map((c) => ({ id: c.key, label: x(c.label), value: render(c, current) }))}
                  />
                  <div className="mt-4 flex flex-wrap gap-2">
                    {spec.actions
                      ?.filter((a) => a.when?.(current) ?? true)
                      .map((a) => (
                        <Button
                          key={a.id}
                          size="sm"
                          variant={a.destructive ? "destructive" : "outline"}
                          onClick={() => request(current, a)}
                        >
                          {x(a.label)}
                        </Button>
                      ))}
                  </div>
                </div>
              </ScrollArea>
            </>
          )}
        </SheetContent>
      </Sheet>
      {spec.create && (
        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{x(spec.create.label)}</DialogTitle>
              <DialogDescription className="sr-only">{x(spec.title)}</DialogDescription>
            </DialogHeader>
            <SchemaForm
              fields={spec.create.fields}
              submitLabel={["Save", "Kaydet"]}
              onSubmit={(v) => {
                setRows((list) => [{ id: `new-${list.length}`, ...spec.create!.row(v) }, ...list])
                setCreating(false)
              }}
            />
          </DialogContent>
        </Dialog>
      )}
      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(undefined)}>
        <AlertDialogContent>
          {confirm && (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {x(confirm.action.label)}: {cell(primary, confirm.row[primary.key])}
                </AlertDialogTitle>
                <AlertDialogDescription>{x(confirm.action.confirm!)}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                <AlertDialogAction
                  variant={confirm.action.destructive ? "destructive" : "default"}
                  onClick={() => perform(confirm.row, confirm.action)}
                >
                  {x(confirm.action.label)}
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  )
}
