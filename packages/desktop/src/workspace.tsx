"use client"

import { useT, type PreferenceStorage } from "@kaiwen-ui/core"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  CommandDialog,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  IconButton,
} from "@kaiwen-ui/web"
import { CheckIcon, ChevronRightIcon, ChevronsUpDownIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react"
import * as React from "react"
import { usePersistentState } from "./layout-state.ts"
import { Shortcut, useShortcuts } from "./shortcuts.tsx"

export interface ActivityItem {
  id: string
  label: string
  icon: React.ReactNode
  shortcut?: string
  badge?: number
}
export interface ActivityBarProps extends Omit<React.ComponentProps<"nav">, "onChange"> {
  items: ActivityItem[]
  value?: string
  onValueChange?: (id: string) => void
  /** Pinned to the bottom, e.g. settings and account. */
  footer?: React.ReactNode
}
/** Vertical icon strip that switches the primary sidebar. */
export function ActivityBar({ items, value, onValueChange, footer, className, ...props }: ActivityBarProps) {
  const t = useT()
  return (
    <nav
      data-slot="activity-bar"
      aria-label={t("workspace.activityBar")}
      className={cn("bg-toolbar flex w-11 shrink-0 flex-col items-center gap-1 border-e py-1.5", className)}
      {...props}
    >
      {items.map((i) => (
        <span key={i.id} className="relative">
          <IconButton
            size="md"
            side="right"
            label={i.badge ? `${i.label} (${i.badge})` : i.label}
            shortcut={i.shortcut}
            aria-current={value === i.id ? "page" : undefined}
            onClick={() => onValueChange?.(i.id)}
            className="text-muted-foreground aria-[current=page]:bg-surface-selected aria-[current=page]:text-foreground [&_svg:not([class*='size-'])]:size-[1.125rem]"
          >
            {i.icon}
          </IconButton>
          {!!i.badge && (
            <span
              aria-hidden
              className="bg-brand text-brand-foreground pointer-events-none absolute -end-0.5 -top-0.5 min-w-3.5 rounded-full px-1 text-center text-2xs leading-3.5 font-semibold tabular-nums"
            >
              {i.badge > 99 ? "99+" : i.badge}
            </span>
          )}
        </span>
      ))}
      {footer && <div className="mt-auto flex flex-col items-center gap-1">{footer}</div>}
    </nav>
  )
}
/** Obsidian-style name for the same strip when it holds commands instead of views. */
export const Ribbon = ActivityBar

export interface SidebarPanelProps extends React.ComponentProps<"aside"> {
  label: string
  header?: React.ReactNode
  footer?: React.ReactNode
}
function SidebarPanel({
  label,
  header,
  footer,
  className,
  children,
  side,
  ...props
}: SidebarPanelProps & { side: "primary" | "secondary" }) {
  return (
    <aside
      data-slot={`${side}-sidebar`}
      aria-label={label}
      className={cn("bg-sidebar text-sidebar-foreground flex size-full min-h-0 min-w-0 flex-col", className)}
      {...props}
    >
      {header && <div className="flex h-(--k-toolbar) shrink-0 items-center gap-1 px-2">{header}</div>}
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1 [&>[data-slot=sidebar-item]+[data-slot=sidebar-item]]:mt-0.5">
        {children}
      </div>
      {footer && <div className="shrink-0 border-t p-1.5">{footer}</div>}
    </aside>
  )
}
export const PrimarySidebar = (props: SidebarPanelProps) => <SidebarPanel side="primary" {...props} />
export const SecondarySidebar = (props: SidebarPanelProps) => <SidebarPanel side="secondary" {...props} />

export function SidebarSection({
  title,
  actions,
  defaultOpen = true,
  children,
  className,
}: {
  title: string
  actions?: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <Collapsible
      defaultOpen={defaultOpen}
      data-slot="sidebar-section"
      className={cn("group/section py-1", className)}
    >
      <div className="flex h-(--k-sidebar-row) items-center">
        <CollapsibleTrigger className="text-subtle-foreground hover:text-foreground focus-visible:ring-ring flex h-full min-w-0 flex-1 items-center gap-1 rounded-md px-1 text-xs font-medium outline-none focus-visible:ring-2">
          <ChevronRightIcon className="size-3 shrink-0 transition-transform group-data-[state=open]/section:rotate-90 rtl:-scale-x-100 rtl:group-data-[state=open]/section:rotate-90" />
          <span className="truncate">{title}</span>
        </CollapsibleTrigger>
        {actions}
      </div>
      <CollapsibleContent>
        <div className="flex flex-col gap-0.5">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
export interface SidebarItemProps extends React.ComponentProps<"button"> {
  /** Renders a link instead of a button. */
  href?: string
  icon?: React.ReactNode
  active?: boolean
  trailing?: React.ReactNode
}
export function SidebarItem({
  icon,
  active,
  trailing,
  href,
  className,
  children,
  ...props
}: SidebarItemProps) {
  // Both elements take the same attributes here; only the tag differs.
  const Tag = (href === undefined ? "button" : "a") as "button"
  return (
    <Tag
      {...(href === undefined ? { type: "button" as const } : { href })}
      data-slot="sidebar-item"
      aria-current={active ? "page" : undefined}
      className={cn(
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground aria-[current=page]:bg-surface-selected aria-[current=page]:text-foreground focus-visible:ring-ring flex h-(--k-sidebar-row) w-full min-w-0 items-center gap-2 rounded-md px-2 text-start text-sm outline-none focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing && <span className="text-subtle-foreground shrink-0 text-xs tabular-nums">{trailing}</span>}
    </Tag>
  )
}

export interface WorkspaceTab {
  id: string
  title: string
  icon?: React.ReactNode
  dirty?: boolean
  closable?: boolean
}
export interface WorkspaceTabsProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  tabs: WorkspaceTab[]
  value?: string
  onValueChange: (id: string) => void
  onClose?: (id: string) => void
  onReorder?: (tabs: WorkspaceTab[]) => void
  onNewTab?: () => void
  /** id of the panel each tab controls, for assistive technology. */
  panelId?: string
}
/** Closable, reorderable document tabs. Arrows move focus, Ctrl+Shift+Arrows reorder, Delete closes. */
export function WorkspaceTabs({
  tabs,
  value,
  onValueChange,
  onClose,
  onReorder,
  onNewTab,
  panelId,
  className,
  ...props
}: WorkspaceTabsProps) {
  const t = useT()
  const list = React.useRef<HTMLDivElement>(null)
  const [drag, setDrag] = React.useState<{ id: string; over?: string } | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const move = (id: string, to: number) => {
    const from = tabs.findIndex((x) => x.id === id)
    if (!onReorder || from < 0 || to < 0 || to >= tabs.length || from === to) return
    const next = [...tabs]
    const [tab] = next.splice(from, 1)
    next.splice(to, 0, tab!)
    onReorder(next)
    setAnnouncement(t("workspace.moveTab", { name: tab!.title, position: to + 1, total: tabs.length }))
  }
  const focus = (i: number) => list.current?.querySelectorAll<HTMLElement>("[role=tab]")[i]?.focus()
  return (
    <div
      data-slot="workspace-tabs"
      className={cn("bg-toolbar flex h-(--k-tab) min-w-0 shrink-0 items-stretch border-b", className)}
      {...props}
    >
      <div
        ref={list}
        role="tablist"
        aria-label={t("workspace.tabs")}
        className="flex min-w-0 items-stretch overflow-x-auto [scrollbar-width:none]"
      >
        {tabs.map((tab, i) => {
          const active = tab.id === value
          return (
            <div
              key={tab.id}
              role="presentation"
              data-active={active}
              data-drag-over={drag?.over === tab.id && drag.id !== tab.id}
              draggable={!!onReorder}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move"
                e.dataTransfer.setData("text/plain", tab.id)
                setDrag({ id: tab.id })
              }}
              onDragOver={(e) => {
                if (drag) {
                  e.preventDefault()
                  if (drag.over !== tab.id) setDrag({ ...drag, over: tab.id })
                }
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (drag) move(drag.id, i)
                setDrag(null)
              }}
              onDragEnd={() => setDrag(null)}
              onAuxClick={(e) => {
                if (e.button === 1 && tab.closable !== false) onClose?.(tab.id)
              }}
              className={cn(
                "group/tab text-muted-foreground hover:text-foreground relative flex max-w-52 min-w-24 items-center border-e",
                "data-[active=true]:bg-background data-[active=true]:text-foreground data-[drag-over=true]:bg-surface-hover",
                active && "after:bg-background after:absolute after:inset-x-0 after:-bottom-px after:h-px",
                drag?.id === tab.id && "opacity-60",
              )}
            >
              <button
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={active ? panelId : undefined}
                aria-keyshortcuts={onClose && tab.closable !== false ? "Delete" : undefined}
                tabIndex={active || (!tabs.some((x) => x.id === value) && i === 0) ? 0 : -1}
                onClick={() => onValueChange(tab.id)}
                onKeyDown={(e) => {
                  const rtl = getComputedStyle(e.currentTarget).direction === "rtl"
                  const step =
                    e.key === "ArrowRight" ? (rtl ? -1 : 1) : e.key === "ArrowLeft" ? (rtl ? 1 : -1) : 0
                  if (step && e.ctrlKey && e.shiftKey) {
                    e.preventDefault()
                    move(tab.id, i + step)
                  } else if (step) {
                    e.preventDefault()
                    focus((i + step + tabs.length) % tabs.length)
                  } else if (e.key === "Home" || e.key === "End") {
                    e.preventDefault()
                    focus(e.key === "Home" ? 0 : tabs.length - 1)
                  } else if (e.key === "Delete" && tab.closable !== false && onClose) {
                    e.preventDefault()
                    onClose(tab.id)
                  }
                }}
                className="focus-visible:ring-ring flex h-full min-w-0 flex-1 items-center gap-2 ps-3 pe-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset [&>svg]:size-3.5 [&>svg]:shrink-0"
              >
                {tab.icon}
                <span className="truncate">{tab.title}</span>
                {tab.dirty && (
                  <span
                    className="bg-muted-foreground size-1.5 shrink-0 rounded-full"
                    role="img"
                    aria-label={t("workspace.unsaved")}
                  />
                )}
              </button>
              {onClose && tab.closable !== false && (
                // Pointer affordance only: a tablist may contain nothing but tabs, and the focused tab closes with Delete.
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  title={t("workspace.closeTab", { name: tab.title })}
                  onClick={() => onClose(tab.id)}
                  className={cn(
                    "hover:bg-surface-hover me-1.5 grid size-5 shrink-0 place-items-center rounded-sm opacity-0 group-hover/tab:opacity-100",
                    active && "opacity-100",
                  )}
                >
                  <XIcon className="size-3" />
                </button>
              )}
            </div>
          )
        })}
      </div>
      {onNewTab && (
        <IconButton className="mx-1 self-center" label={t("workspace.newTab")} onClick={onNewTab}>
          <PlusIcon />
        </IconButton>
      )}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}
/** Tab state with sensible close behavior: closing the active tab activates its neighbor. */
export function useWorkspaceTabs(
  initial: WorkspaceTab[],
  options: { storage?: PreferenceStorage; storageKey?: string } = {},
) {
  const [tabs, setTabs] = React.useState(initial)
  const [active, setActive] = usePersistentState(
    options.storageKey ?? "kaiwen-active-tab",
    initial[0]?.id ?? "",
    options.storage,
  )
  const value = tabs.some((x) => x.id === active) ? active : (tabs[0]?.id ?? "")
  const open = (tab: WorkspaceTab) => {
    setTabs((list) => (list.some((x) => x.id === tab.id) ? list : [...list, tab]))
    setActive(tab.id)
  }
  const close = (id: string) => {
    const i = tabs.findIndex((x) => x.id === id)
    const next = tabs.filter((x) => x.id !== id)
    setTabs(next)
    if (id === value) setActive((next[i] ?? next[i - 1])?.id ?? "")
  }
  return { tabs, value, open, close, setTabs, setValue: setActive }
}

export function StatusBar({ className, ...props }: React.ComponentProps<"footer">) {
  const t = useT()
  return (
    <footer
      data-slot="status-bar"
      aria-label={t("workspace.statusBar")}
      className={cn(
        "bg-toolbar text-muted-foreground flex h-(--k-statusbar) shrink-0 items-center gap-0.5 border-t px-1.5 text-xs",
        className,
      )}
      {...props}
    />
  )
}
export function StatusBarItem({
  align = "start",
  icon,
  className,
  children,
  onClick,
  ...props
}: { align?: "start" | "end"; icon?: React.ReactNode } & React.ComponentProps<"button">) {
  const Tag = onClick ? "button" : "span"
  return (
    <Tag
      data-slot="status-bar-item"
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={cn(
        "inline-flex h-full items-center gap-1 truncate rounded-xs px-1.5 tabular-nums [&>svg]:size-3",
        align === "end" && "ms-auto [&~&]:ms-0",
        onClick &&
          "hover:bg-surface-hover hover:text-foreground focus-visible:ring-ring outline-none focus-visible:ring-1",
        className,
      )}
      {...(props as object)}
    >
      {icon}
      {children}
    </Tag>
  )
}
export function PanelToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="panel-toolbar"
      role="toolbar"
      className={cn(
        "bg-background flex h-(--k-toolbar) shrink-0 items-center gap-1 border-b px-2",
        className,
      )}
      {...props}
    />
  )
}
export function FloatingToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="floating-toolbar"
      role="toolbar"
      className={cn(
        "bg-popover flex w-fit items-center gap-0.5 rounded-lg border p-1 shadow-floating",
        className,
      )}
      {...props}
    />
  )
}
export function BreadcrumbBar({
  items,
  onNavigate,
  className,
}: {
  items: { id: string; label: string }[]
  onNavigate?: (id: string) => void
  className?: string
}) {
  return (
    <Breadcrumb className={cn("min-w-0", className)}>
      <BreadcrumbList className="flex-nowrap text-sm">
        {items.map((item, i) => (
          <React.Fragment key={item.id}>
            {i > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem className="min-w-0">
              {i === items.length - 1 ? (
                <BreadcrumbPage className="truncate">{item.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <button type="button" className="truncate" onClick={() => onNavigate?.(item.id)}>
                    {item.label}
                  </button>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export interface SwitcherOption {
  id: string
  name: string
  description?: string
  icon?: React.ReactNode
}
export function WorkspaceSwitcher({
  options,
  value,
  onValueChange,
  label,
  footer,
  className,
}: {
  options: SwitcherOption[]
  value: string
  onValueChange: (id: string) => void
  label: string
  footer?: React.ReactNode
  className?: string
}) {
  const current = options.find((o) => o.id === value)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`${label}: ${current?.name ?? ""}`}
          className={cn("w-full min-w-0 justify-start px-2", className)}
        >
          {current?.icon}
          <span className="truncate">{current?.name}</span>
          <ChevronsUpDownIcon className="text-subtle-foreground ms-auto" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        {options.map((o) => (
          <DropdownMenuItem key={o.id} onSelect={() => onValueChange(o.id)}>
            {o.icon}
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{o.name}</span>
              {o.description && (
                <span className="text-muted-foreground truncate text-xs">{o.description}</span>
              )}
            </span>
            {o.id === value && <CheckIcon className="ms-auto" />}
          </DropdownMenuItem>
        ))}
        {footer}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
export const AccountSwitcher = WorkspaceSwitcher

export interface PaletteCommand {
  id: string
  label: string
  group?: string
  icon?: React.ReactNode
  keywords?: string[]
  shortcut?: string
  disabled?: boolean
  run: () => void
}
export interface CommandPaletteProps {
  commands: PaletteCommand[]
  open: boolean
  onOpenChange: (open: boolean) => void
  placeholder?: string
  /** Binds this shortcut to toggle the palette. */
  shortcut?: string
}
export function CommandPalette({ commands, open, onOpenChange, placeholder, shortcut }: CommandPaletteProps) {
  const t = useT()
  useShortcuts(shortcut ? [{ keys: shortcut, allowInInput: true, run: () => onOpenChange(!open) }] : [])
  const groups = [...new Set(commands.map((c) => c.group))]
  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("command.title")}
      description={t("command.description")}
    >
      <Command>
        <CommandInput placeholder={placeholder ?? t("command.placeholder")} />
        <CommandList>
          <CommandEmpty>{t("common.noResults")}</CommandEmpty>
          {groups.map((g) => (
            <CommandGroup key={g ?? ""} heading={g}>
              {commands
                .filter((c) => c.group === g)
                .map((c) => (
                  <CommandItem
                    key={c.id}
                    value={c.id}
                    keywords={[c.label, ...(c.keywords ?? [])]}
                    disabled={c.disabled}
                    onSelect={() => {
                      onOpenChange(false)
                      c.run()
                    }}
                  >
                    {c.icon}
                    <span className="truncate">{c.label}</span>
                    {c.shortcut && (
                      <CommandShortcut>
                        <Shortcut keys={c.shortcut} />
                      </CommandShortcut>
                    )}
                  </CommandItem>
                ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
/** Palette preset for jumping to documents. */
export function QuickSwitcher({
  items,
  onSelect,
  ...props
}: {
  items: { id: string; label: string; group?: string; icon?: React.ReactNode }[]
  onSelect: (id: string) => void
} & Omit<CommandPaletteProps, "commands">) {
  return <CommandPalette commands={items.map((i) => ({ ...i, run: () => onSelect(i.id) }))} {...props} />
}
/** Search field look-alike that opens a palette. */
export function GlobalSearch({
  onOpen,
  shortcut,
  label,
  className,
}: {
  onOpen: () => void
  shortcut?: string
  label?: string
  className?: string
}) {
  const t = useT()
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onOpen}
      className={cn("text-muted-foreground w-full max-w-72 justify-start", className)}
    >
      <SearchIcon />
      <span className="truncate">{label ?? t("common.search")}</span>
      {shortcut && (
        <span className="ms-auto">
          <Shortcut keys={shortcut} />
        </span>
      )}
    </Button>
  )
}
