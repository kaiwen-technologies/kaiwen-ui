"use client"

import {
  Avatar,
  AvatarFallback,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  Sheet,
  SheetContent,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SheetBar,
} from "@kaiwen-ui/web"
import { useT } from "@kaiwen-ui/core"
import { PanelToolbar, WorkspaceSwitcher } from "@kaiwen-ui/desktop"
import { ChevronRightIcon, LogOutIcon, MenuIcon, SettingsIcon, UserIcon } from "lucide-react"
import * as React from "react"
import { useText, type L } from "../text.ts"

export interface NavItem {
  id: string
  label: string | L
  icon?: React.ReactNode
  badge?: number
  children?: NavItem[]
}
export interface NavGroup {
  id: string
  label?: string | L
  items: NavItem[]
}
interface NavProps {
  groups: NavGroup[]
  value: string
  onNavigate: (id: string) => void
}

/** One or more nesting levels; branches containing the active page start open. */
export function MultiLevelNavigation({ groups, value, onNavigate }: NavProps) {
  const x = useText()
  return groups.map((g) => (
    <SidebarGroup key={g.id}>
      {g.label && <SidebarGroupLabel>{x(g.label)}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {g.items.map((item) =>
            item.children ? (
              <Collapsible
                key={item.id}
                asChild
                defaultOpen={item.children.some((c) => c.id === value)}
                className="group/branch"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={x(item.label)}>
                      {item.icon}
                      <span>{x(item.label)}</span>
                      <ChevronRightIcon className="ms-auto transition-transform group-data-[state=open]/branch:rotate-90 rtl:-scale-x-100" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.children.map((c) => (
                        <SidebarMenuSubItem key={c.id}>
                          <SidebarMenuSubButton asChild isActive={c.id === value}>
                            <button
                              type="button"
                              className="w-full"
                              aria-current={c.id === value ? "page" : undefined}
                              onClick={() => onNavigate(c.id)}
                            >
                              {x(c.label)}
                            </button>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  tooltip={x(item.label)}
                  isActive={item.id === value}
                  aria-current={item.id === value ? "page" : undefined}
                  onClick={() => onNavigate(item.id)}
                >
                  {item.icon}
                  <span>{x(item.label)}</span>
                </SidebarMenuButton>
                {!!item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
              </SidebarMenuItem>
            ),
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ))
}
export interface ApplicationSidebarProps extends NavProps {
  header?: React.ReactNode
  footer?: React.ReactNode
  collapsible?: "offcanvas" | "icon" | "none"
  className?: string
}
/** Use inside SidebarApplicationLayout. */
export function ApplicationSidebar({
  header,
  footer,
  collapsible = "offcanvas",
  className,
  ...nav
}: ApplicationSidebarProps) {
  return (
    <Sidebar collapsible={collapsible} className={className}>
      {header && <SidebarHeader>{header}</SidebarHeader>}
      <SidebarContent>
        <MultiLevelNavigation {...nav} />
      </SidebarContent>
      {footer && <SidebarFooter>{footer}</SidebarFooter>}
      {collapsible !== "none" && <SidebarRail />}
    </Sidebar>
  )
}
/** Collapses to icons with tooltips. */
export const CollapsibleSidebar = (p: Omit<ApplicationSidebarProps, "collapsible">) => (
  <ApplicationSidebar collapsible="icon" {...p} />
)
/** Always icon-only. */
export function IconSidebar({
  items,
  value,
  onNavigate,
  footer,
}: {
  items: NavItem[]
  value: string
  onNavigate: (id: string) => void
  footer?: React.ReactNode
}) {
  const x = useText()
  const t = useT()
  return (
    <nav
      aria-label={t("common.navigation")}
      className="bg-sidebar flex h-full w-12 shrink-0 flex-col items-center gap-1 border-e py-2"
    >
      {items.map((i) => (
        <IconButton
          key={i.id}
          size="md"
          side="right"
          label={x(i.label)}
          aria-current={i.id === value ? "page" : undefined}
          className="text-muted-foreground aria-[current=page]:bg-surface-selected aria-[current=page]:text-foreground"
          onClick={() => onNavigate(i.id)}
        >
          {i.icon}
        </IconButton>
      ))}
      {footer && <div className="mt-auto">{footer}</div>}
    </nav>
  )
}
/** Horizontal page links; the active one is announced. */
export function TopNavigation({
  items,
  value,
  onNavigate,
}: {
  items: NavItem[]
  value: string
  onNavigate: (id: string) => void
}) {
  const x = useText()
  return (
    <NavigationMenu viewport={false} className="max-w-none justify-start">
      <NavigationMenuList>
        {items.map((i) => (
          <NavigationMenuItem key={i.id}>
            <NavigationMenuLink asChild active={i.id === value}>
              <button type="button" className="text-sm" onClick={() => onNavigate(i.id)}>
                {x(i.label)}
              </button>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
export function ApplicationHeader({
  brand,
  children,
  actions,
  className,
}: {
  brand?: React.ReactNode
  children?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-1 items-center gap-3", className)}>
      {brand && <span className="shrink-0 font-medium">{brand}</span>}
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex shrink-0 items-center gap-1">{actions}</div>
    </div>
  )
}
export interface ToolbarAction {
  id: string
  label: string | L
  icon: React.ReactNode
  shortcut?: string
  pressed?: boolean
  disabled?: boolean
  onSelect: () => void
}
/** Icon actions grouped by separators. */
export function DesktopToolbar({
  groups,
  children,
}: {
  groups: ToolbarAction[][]
  children?: React.ReactNode
}) {
  const x = useText()
  return (
    <PanelToolbar>
      {groups.map((g, i) => (
        <div key={i} className={cn("flex items-center gap-0.5", i > 0 && "border-s ps-1.5 ms-1")}>
          {g.map((a) => (
            <IconButton
              key={a.id}
              label={x(a.label)}
              shortcut={a.shortcut}
              aria-pressed={a.pressed}
              disabled={a.disabled}
              onClick={a.onSelect}
            >
              {a.icon}
            </IconButton>
          ))}
        </div>
      ))}
      {children}
    </PanelToolbar>
  )
}
export function MobileHeader({
  title,
  groups,
  value,
  onNavigate,
  actions,
}: NavProps & { title: React.ReactNode; actions?: React.ReactNode }) {
  const t = useT()
  const x = useText()
  const [open, setOpen] = React.useState(false)
  return (
    <header className="bg-toolbar flex h-[calc(var(--k-control)+0.75rem)] items-center gap-2 border-b px-2">
      <IconButton size="md" label={t("common.navigation")} onClick={() => setOpen(true)}>
        <MenuIcon />
      </IconButton>
      <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
      {actions}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="w-72 gap-0 p-0"
          showCloseButton={false}
          aria-describedby={undefined}
        >
          <SheetBar>{title}</SheetBar>
          <nav aria-label={t("common.navigation")} className="grid min-h-0 gap-0.5 overflow-y-auto p-2">
            {groups
              .flatMap((g) => g.items)
              .flatMap((i) => i.children ?? [i])
              .map((i) => (
                <Button
                  key={i.id}
                  variant="ghost"
                  aria-current={i.id === value ? "page" : undefined}
                  className="aria-[current=page]:bg-surface-selected justify-start"
                  onClick={() => {
                    onNavigate(i.id)
                    setOpen(false)
                  }}
                >
                  {i.icon}
                  {x(i.label)}
                </Button>
              ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  )
}
export function BreadcrumbNavigation({
  items,
  onNavigate,
}: {
  items: { id: string; label: string | L }[]
  onNavigate: (id: string) => void
}) {
  const x = useText()
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((i, n) => (
          <React.Fragment key={i.id}>
            {n > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {n === items.length - 1 ? (
                <BreadcrumbPage>{x(i.label)}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <button type="button" onClick={() => onNavigate(i.id)}>
                    {x(i.label)}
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
export interface Account {
  id: string
  name: string
  email: string
}
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
export function AccountMenu({
  account,
  onSelect,
  compact,
}: {
  account: Account
  onSelect?: (action: "profile" | "settings" | "sign-out") => void
  compact?: boolean
}) {
  const x = useText()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={compact ? "icon-sm" : "sm"}
          aria-label={compact ? x(["Account menu", "Hesap menüsü"]) : undefined}
          className={cn(!compact && "w-full justify-start")}
        >
          <Avatar className="size-5">
            <AvatarFallback className="text-2xs">{initials(account.name)}</AvatarFallback>
          </Avatar>
          {!compact && <span className="truncate">{account.name}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>
          <span className="block truncate">{account.name}</span>
          <span className="text-muted-foreground block truncate text-xs font-normal">{account.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onSelect?.("profile")}>
          <UserIcon />
          {x(["Profile", "Profil"])}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onSelect?.("settings")}>
          <SettingsIcon />
          {x(["Settings", "Ayarlar"])}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => onSelect?.("sign-out")}>
          <LogOutIcon />
          {x(["Sign out", "Çıkış yap"])}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
export const WorkspaceMenu = WorkspaceSwitcher
