"use client"

import { useLocale } from "@kaiwen-ui/core"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type Table as TableInstance,
  type VisibilityState,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  Columns3Icon,
} from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Button } from "./button.tsx"
import { Checkbox } from "./checkbox.tsx"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./dropdown-menu.tsx"
import { IconButton } from "./icon-button.tsx"
import { Input } from "./input.tsx"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table.tsx"

export type { ColumnDef } from "@tanstack/react-table"

export interface DataTableProps<T> {
  columns: ColumnDef<T, any>[]
  data: T[]
  getRowId?: (row: T) => string
  /** Accessible name of the table. */
  label: string
  selectable?: boolean
  onSelectionChange?: (ids: string[]) => void
  onRowClick?: (row: T) => void
  /** Rows per page. 0 disables paging. */
  pageSize?: number
  /** Render only visible rows inside a scroll area of this height. Disables paging. */
  virtualHeight?: number
  toolbar?: React.ReactNode
  searchable?: boolean
  empty?: React.ReactNode
  className?: string
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
  label,
  selectable,
  onSelectionChange,
  onRowClick,
  pageSize = 10,
  virtualHeight,
  toolbar,
  searchable = true,
  empty,
  className,
}: DataTableProps<T>) {
  const { t, compare } = useLocale()
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const allColumns = React.useMemo<ColumnDef<T, any>[]>(
    () =>
      selectable
        ? [
            {
              id: "select",
              size: 36,
              enableSorting: false,
              enableHiding: false,
              header: ({ table }) => (
                <Checkbox
                  aria-label={t("table.selectAll")}
                  checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && "indeterminate")}
                  onCheckedChange={(v) => table.toggleAllRowsSelected(!!v)}
                />
              ),
              cell: ({ row }) => (
                <Checkbox
                  aria-label={t("table.selectRow")}
                  checked={row.getIsSelected()}
                  onClick={(e) => e.stopPropagation()}
                  onCheckedChange={(v) => row.toggleSelected(!!v)}
                />
              ),
            },
            ...columns,
          ]
        : columns,
    [columns, selectable, t],
  )
  const paged = pageSize > 0 && !virtualHeight
  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId,
    defaultColumn: {
      sortingFn: (a, b, id) => {
        const [x, y] = [a.getValue(id), b.getValue(id)]
        return typeof x === "number" && typeof y === "number"
          ? x - y
          : compare(String(x ?? ""), String(y ?? ""))
      },
    },
    state: { sorting, globalFilter, columnVisibility, rowSelection },
    initialState: { pagination: { pageIndex: 0, pageSize: paged ? pageSize : Number.MAX_SAFE_INTEGER } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === "function" ? updater(rowSelection) : updater
      setRowSelection(next)
      onSelectionChange?.(Object.keys(next).filter((k) => next[k]))
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    ...(paged ? { getPaginationRowModel: getPaginationRowModel() } : {}),
  })
  const rows = table.getRowModel().rows
  const scroller = React.useRef<HTMLDivElement>(null)
  const virtual = useVirtualizer({
    count: rows.length,
    enabled: !!virtualHeight,
    getScrollElement: () => scroller.current,
    estimateSize: () => 32,
    overscan: 12,
  })
  const items = virtual.getVirtualItems()
  const visible = virtualHeight ? items.map((i) => rows[i.index]).filter((r) => r !== undefined) : rows
  const before = virtualHeight ? (items[0]?.start ?? 0) : 0
  const after = virtualHeight ? virtual.getTotalSize() - (items.at(-1)?.end ?? 0) : 0
  const span = table.getVisibleLeafColumns().length

  return (
    <div data-slot="data-table" className={cn("flex min-w-0 flex-col gap-(--k-panel-gap)", className)}>
      {(searchable || toolbar) && (
        <DataTableToolbar table={table} filter={globalFilter} searchable={searchable}>
          {toolbar}
        </DataTableToolbar>
      )}
      <div
        ref={scroller}
        className={cn(
          "rounded-lg border [&_[data-slot=table-container]]:overflow-visible",
          // Rounded sizes can add a pixel, which would show a scrollbar beside a table that fits.
          virtualHeight ? "overflow-auto" : "overflow-x-auto overflow-y-hidden",
        )}
        style={virtualHeight ? { height: virtualHeight } : undefined}
        tabIndex={virtualHeight ? 0 : undefined}
      >
        <Table aria-label={label} aria-rowcount={virtualHeight ? rows.length + 1 : undefined}>
          <TableHeader className={cn(virtualHeight && "bg-surface sticky top-0 z-10")}>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((h) => {
                  const sorted = h.column.getIsSorted()
                  const content = h.isPlaceholder
                    ? null
                    : flexRender(h.column.columnDef.header, h.getContext())
                  return (
                    <TableHead
                      key={h.id}
                      style={h.column.id === "select" ? { width: 36 } : undefined}
                      aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
                    >
                      {h.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={h.column.getToggleSortingHandler()}
                          className="hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2"
                        >
                          {content}
                          {sorted === "asc" ? (
                            <ArrowUpIcon className="size-3" />
                          ) : sorted === "desc" ? (
                            <ArrowDownIcon className="size-3" />
                          ) : (
                            <ChevronsUpDownIcon className="text-subtle-foreground size-3 opacity-60" />
                          )}
                        </button>
                      ) : (
                        content
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {before > 0 && (
              <tr aria-hidden style={{ height: before }}>
                <td colSpan={span} />
              </tr>
            )}
            {visible.map((row) => (
              <TableRow
                key={row.id}
                aria-rowindex={virtualHeight ? row.index + 2 : undefined}
                data-state={row.getIsSelected() ? "selected" : undefined}
                onClick={onRowClick && (() => onRowClick(row.original))}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={
                  onRowClick &&
                  ((e) => {
                    if (e.key === "Enter" && e.target === e.currentTarget) onRowClick(row.original)
                  })
                }
                className={cn(
                  onRowClick &&
                    "focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-inset",
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {after > 0 && (
              <tr aria-hidden style={{ height: after }}>
                <td colSpan={span} />
              </tr>
            )}
            {!rows.length && (
              <TableRow>
                <TableCell colSpan={span} className="text-muted-foreground h-24 text-center">
                  {empty ?? t("common.noResults")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {paged && data.length > pageSize && <DataTablePagination table={table} />}
    </div>
  )
}

export function DataTableToolbar<T>({
  table,
  filter,
  searchable,
  children,
}: {
  table: TableInstance<T>
  filter: string
  searchable?: boolean
  children?: React.ReactNode
}) {
  const { t } = useLocale()
  return (
    <div data-slot="data-table-toolbar" className="flex flex-wrap items-center gap-2">
      {searchable && (
        <Input
          type="search"
          aria-label={t("table.filter")}
          placeholder={t("table.filter")}
          value={filter}
          onChange={(e) => table.setGlobalFilter(e.target.value)}
          className="w-full max-w-60"
        />
      )}
      {children}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="ms-auto">
            <Columns3Icon />
            {t("table.columns")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {table
            .getAllLeafColumns()
            .filter((c) => c.getCanHide())
            .map((c) => (
              <DropdownMenuCheckboxItem
                key={c.id}
                checked={c.getIsVisible()}
                onCheckedChange={(v) => c.toggleVisibility(!!v)}
                onSelect={(e) => e.preventDefault()}
              >
                {typeof c.columnDef.header === "string" ? c.columnDef.header : c.id}
              </DropdownMenuCheckboxItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function DataTablePagination<T>({ table }: { table: TableInstance<T> }) {
  const { t } = useLocale()
  const selected = table.getSelectedRowModel().rows.length
  return (
    <div data-slot="data-table-pagination" className="text-muted-foreground flex items-center gap-2 text-sm">
      <span className="me-auto">
        {selected
          ? t("common.selected", { count: selected })
          : t("common.items", { count: table.getFilteredRowModel().rows.length })}
      </span>
      <span className="tabular-nums">
        {t("pagination.status", {
          page: table.getState().pagination.pageIndex + 1,
          total: Math.max(1, table.getPageCount()),
        })}
      </span>
      <IconButton
        variant="outline"
        label={t("pagination.previous")}
        disabled={!table.getCanPreviousPage()}
        onClick={() => table.previousPage()}
      >
        <ChevronLeftIcon className="rtl:-scale-x-100" />
      </IconButton>
      <IconButton
        variant="outline"
        label={t("pagination.next")}
        disabled={!table.getCanNextPage()}
        onClick={() => table.nextPage()}
      >
        <ChevronRightIcon className="rtl:-scale-x-100" />
      </IconButton>
    </div>
  )
}
