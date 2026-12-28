"use client"

import { useT } from "@kaiwen-ui/core"
import {
  cn,
  IconButton,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kaiwen-ui/web"
import { XIcon } from "lucide-react"
import * as React from "react"

export { ResizablePanel }

/** Percentage-based split built on react-resizable-panels. */
export function SplitPane({
  children,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof ResizablePanelGroup>) {
  const panes = React.Children.toArray(children)
  return (
    <ResizablePanelGroup orientation={orientation} {...props}>
      {panes.map((pane, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ResizableHandle />}
          <ResizablePanel minSize="10%">{pane}</ResizablePanel>
        </React.Fragment>
      ))}
    </ResizablePanelGroup>
  )
}

export interface DockPanelProps extends Omit<React.ComponentProps<"div">, "onResize"> {
  side: "start" | "end" | "bottom"
  open: boolean
  /** px */
  size: number
  onSizeChange: (size: number) => void
  minSize?: number
  maxSize?: number
  onOpenChange?: (open: boolean) => void
}
/**
 * Fixed-pixel docked panel, the behavior desktop sidebars need. Dragging writes to the DOM directly and
 * commits once on release, so the workspace does not re-render per pointer event.
 */
export function DockPanel({
  side,
  open,
  size,
  onSizeChange,
  minSize = 160,
  maxSize = 520,
  onOpenChange,
  className,
  children,
  ...props
}: DockPanelProps) {
  const t = useT()
  const ref = React.useRef<HTMLDivElement>(null)
  const vertical = side === "bottom"
  const clamp = (v: number) => Math.min(maxSize, Math.max(minSize, v))
  const start = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !ref.current) return
    e.preventDefault()
    const el = ref.current
    const handle = e.currentTarget
    const rtl = getComputedStyle(el).direction === "rtl"
    const sign = (side === "start" ? 1 : -1) * (rtl && !vertical ? -1 : 1)
    const origin = vertical ? e.clientY : e.clientX
    let next = size
    let collapsed = false
    handle.setPointerCapture(e.pointerId)
    el.dataset.resizing = "true"
    const onMove = (m: PointerEvent) => {
      const raw = size + ((vertical ? m.clientY : m.clientX) - origin) * sign
      collapsed = !!onOpenChange && raw < minSize / 2
      next = clamp(raw)
      el.style.setProperty("--dock-size", `${collapsed ? 0 : next}px`)
    }
    const end = () => {
      handle.removeEventListener("pointermove", onMove)
      handle.removeEventListener("pointerup", end)
      handle.removeEventListener("pointercancel", end)
      delete el.dataset.resizing
      if (collapsed) {
        el.style.setProperty("--dock-size", `${size}px`)
        onOpenChange?.(false)
      } else if (next !== size) onSizeChange(next)
    }
    handle.addEventListener("pointermove", onMove)
    handle.addEventListener("pointerup", end)
    handle.addEventListener("pointercancel", end)
  }
  return (
    <div
      ref={ref}
      data-slot="dock-panel"
      data-side={side}
      data-state={open ? "open" : "closed"}
      inert={!open}
      style={
        {
          "--dock-size": `${size}px`,
          [vertical ? "height" : "width"]: open ? "var(--dock-size)" : 0,
        } as React.CSSProperties
      }
      className={cn(
        "relative shrink-0 ease-out data-[resizing=true]:transition-none",
        vertical ? "w-full transition-[height]" : "h-full transition-[width]",
        "duration-(--k-duration-panel)",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "size-full overflow-hidden",
          open && (side === "start" ? "border-e" : side === "end" ? "border-s" : "border-t"),
        )}
      >
        <div
          className="size-full"
          style={vertical ? { height: "var(--dock-size)" } : { width: "var(--dock-size)" }}
        >
          {children}
        </div>
      </div>
      {open && (
        <div
          role="separator"
          tabIndex={0}
          aria-label={t("workspace.resize")}
          aria-orientation={vertical ? "horizontal" : "vertical"}
          aria-valuenow={Math.round(size)}
          aria-valuemin={minSize}
          aria-valuemax={maxSize}
          onPointerDown={start}
          onKeyDown={(e) => {
            const grow = vertical ? "ArrowUp" : side === "start" ? "ArrowRight" : "ArrowLeft"
            const shrink = vertical ? "ArrowDown" : side === "start" ? "ArrowLeft" : "ArrowRight"
            const step = e.shiftKey ? 40 : 8
            if (e.key === grow) onSizeChange(clamp(size + step))
            else if (e.key === shrink) onSizeChange(clamp(size - step))
            else if (e.key === "Home") onSizeChange(minSize)
            else if (e.key === "End") onSizeChange(maxSize)
            else if (e.key === "Enter" && onOpenChange) onOpenChange(false)
            else return
            e.preventDefault()
          }}
          className={cn(
            "hover:bg-ring/50 focus-visible:bg-ring absolute z-10 touch-none outline-none",
            vertical ? "inset-x-0 -top-0.5 h-1 cursor-row-resize" : "inset-y-0 w-1 cursor-col-resize",
            side === "start" && "-end-0.5",
            side === "end" && "-start-0.5",
          )}
        />
      )}
    </div>
  )
}
export const BottomPanel = (props: Omit<DockPanelProps, "side">) => <DockPanel side="bottom" {...props} />
export const CollapsiblePanel = DockPanel

export function PanelHeader({
  title,
  onClose,
  children,
  className,
  ...props
}: { title?: React.ReactNode; onClose?: () => void } & Omit<React.ComponentProps<"div">, "title">) {
  const t = useT()
  return (
    <div
      data-slot="panel-header"
      className={cn("flex h-(--k-toolbar) shrink-0 items-center gap-1 border-b px-2", className)}
      {...props}
    >
      {title && <h2 className="truncate px-1 text-sm font-medium">{title}</h2>}
      {children}
      {onClose && (
        <IconButton className="ms-auto" label={t("common.close")} onClick={onClose}>
          <XIcon />
        </IconButton>
      )}
    </div>
  )
}
export function PanelActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="panel-actions"
      className={cn("ms-auto flex items-center gap-0.5", className)}
      {...props}
    />
  )
}
/** Tab strip for panels. Wrap the panels in the returned Tabs via children (TabsContent). */
export function PanelTabs({
  tabs,
  value,
  onValueChange,
  actions,
  children,
  className,
}: {
  tabs: { id: string; label: string }[]
  value: string
  onValueChange: (id: string) => void
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <Tabs value={value} onValueChange={onValueChange} className={cn("size-full min-h-0 gap-0", className)}>
      <div className="flex h-(--k-toolbar) shrink-0 items-center border-b px-1">
        <TabsList variant="line">
          {tabs.map((x) => (
            <TabsTrigger key={x.id} value={x.id}>
              {x.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {actions && <PanelActions>{actions}</PanelActions>}
      </div>
      <TabsContent value={value} className="mt-0 min-h-0 flex-1 overflow-y-auto">
        {children}
      </TabsContent>
    </Tabs>
  )
}
export function InspectorPanel({
  title,
  onClose,
  className,
  children,
  ...props
}: { title: string; onClose?: () => void } & Omit<React.ComponentProps<"section">, "title">) {
  return (
    <section
      data-slot="inspector-panel"
      aria-label={title}
      className={cn("bg-panel flex size-full min-h-0 flex-col", className)}
      {...props}
    >
      <PanelHeader title={title} onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </section>
  )
}

export interface PropertyRow {
  id: string
  label: string
  value: React.ReactNode
}
/** Label/value grid. Values may be plain text or editors such as Input and Switch. */
export function PropertyGrid({
  rows,
  className,
  ...props
}: { rows: PropertyRow[] } & React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="property-grid"
      className={cn("grid grid-cols-[minmax(5rem,2fr)_3fr] items-center text-sm", className)}
      {...props}
    >
      {rows.map((r) => (
        <React.Fragment key={r.id}>
          <dt className="text-muted-foreground flex min-h-(--k-control) items-center px-3">{r.label}</dt>
          <dd className="flex min-h-(--k-control) min-w-0 items-center pe-3 [overflow-wrap:anywhere]">
            {r.value}
          </dd>
        </React.Fragment>
      ))}
    </dl>
  )
}
export function PropertiesPanel({
  groups,
  ...props
}: { groups: { title: string; rows: PropertyRow[] }[] } & React.ComponentProps<typeof InspectorPanel>) {
  return (
    <InspectorPanel {...props}>
      {groups.map((g) => (
        <section key={g.title} className="border-b py-2 last:border-b-0">
          <h3 className="text-subtle-foreground px-3 pb-1 text-xs font-medium">{g.title}</h3>
          <PropertyGrid rows={g.rows} />
        </section>
      ))}
    </InspectorPanel>
  )
}
