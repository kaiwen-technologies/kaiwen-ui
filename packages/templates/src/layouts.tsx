"use client"

import {
  cn,
  IconButton,
  ResizableHandle,
  ResizablePanelGroup,
  Sheet,
  SheetContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  Text,
  useIsMobile,
  SheetBar,
} from "@kaiwen-ui/web"
import { useT, type PreferenceStorage } from "@kaiwen-ui/core"
import {
  ActivityBar,
  BottomPanel,
  DockPanel,
  ResizablePanel,
  StatusBar,
  useWorkspaceLayout,
  WindowControls,
  WindowFrame,
  WindowTitlebar,
  WorkspaceTabs,
  type ActivityItem,
  type WorkspaceTabsProps,
} from "@kaiwen-ui/desktop"
import { ArrowLeftIcon, PanelBottomIcon, PanelLeftIcon, PanelRightIcon } from "lucide-react"
import * as React from "react"
import { useText } from "./text.ts"

type Slot = React.ReactNode
type Div = Omit<React.ComponentProps<"div">, "title">

const EmbeddedContext = React.createContext(false)
/** Wrap a page shown inside another page, e.g. a preview, so the document keeps a single `main` landmark. */
export const Embedded = ({ children }: { children: Slot }) => (
  <EmbeddedContext value>{children}</EmbeddedContext>
)
export function Main(props: React.ComponentPropsWithoutRef<"main">) {
  const Tag = React.useContext(EmbeddedContext) ? "div" : "main"
  return <Tag {...props} />
}

export interface WorkspaceShellProps extends Omit<Div, "children"> {
  title?: Slot
  /** Title bar with window controls. Leave out inside a native frame. */
  titlebar?: Slot
  windowControls?: boolean
  activity?: { items: ActivityItem[]; value?: string; onValueChange?: (id: string) => void; footer?: Slot }
  primary?: Slot
  secondary?: Slot
  bottom?: Slot
  tabs?: WorkspaceTabsProps
  statusBar?: Slot
  /** Persists panel sizes and visibility under this key. */
  storage?: PreferenceStorage
  storageKey?: string
  /** Panels open on first use. */
  open?: { primary?: boolean; secondary?: boolean; bottom?: boolean }
  children: Slot
}
/**
 * Desktop shell every workspace layout is built from. Each slot is optional; a missing slot leaves no gap and no toggle.
 * On narrow windows the side panels become sheets.
 */
export function WorkspaceShell({
  title,
  titlebar,
  windowControls = true,
  activity,
  primary,
  secondary,
  bottom,
  tabs,
  statusBar,
  storage,
  storageKey,
  open,
  children,
  className,
  ...props
}: WorkspaceShellProps) {
  const x = useText()
  const narrow = useIsMobile()
  // The surrounding window already has its controls.
  const embedded = React.useContext(EmbeddedContext)
  const { layout, update } = useWorkspaceLayout({
    storage,
    storageKey,
    initial: {
      primaryOpen: open?.primary ?? true,
      secondaryOpen: open?.secondary ?? false,
      bottomOpen: open?.bottom ?? false,
    },
  })
  const [sheet, setSheet] = React.useState<"primary" | "secondary" | null>(null)
  const toggle = (side: "primary" | "secondary") =>
    narrow
      ? setSheet((s) => (s === side ? null : side))
      : update(
          side === "primary"
            ? { primaryOpen: !layout.primaryOpen }
            : { secondaryOpen: !layout.secondaryOpen },
        )
  const labels = {
    primary: x(["Sidebar", "Kenar çubuğu"]),
    secondary: x(["Details panel", "Ayrıntı paneli"]),
    bottom: x(["Bottom panel", "Alt panel"]),
  }
  const toggles = (
    <>
      {bottom && (
        <IconButton
          label={labels.bottom}
          aria-pressed={layout.bottomOpen}
          onClick={() => update({ bottomOpen: !layout.bottomOpen })}
        >
          <PanelBottomIcon />
        </IconButton>
      )}
      {secondary && (
        <IconButton
          label={labels.secondary}
          aria-pressed={narrow ? sheet === "secondary" : layout.secondaryOpen}
          onClick={() => toggle("secondary")}
        >
          <PanelRightIcon className="rtl:-scale-x-100" />
        </IconButton>
      )}
    </>
  )
  const showBar = title !== undefined || titlebar !== undefined
  return (
    <WindowFrame className={cn("size-full", className)} {...props}>
      {showBar && (
        <WindowTitlebar
          title={titlebar ? undefined : title}
          controls={windowControls && !embedded}
          icon={
            primary && (
              <IconButton
                label={labels.primary}
                aria-pressed={narrow ? sheet === "primary" : layout.primaryOpen}
                onClick={() => toggle("primary")}
              >
                <PanelLeftIcon className="rtl:-scale-x-100" />
              </IconButton>
            )
          }
        >
          {titlebar}
          <div className="ms-auto flex items-center">{toggles}</div>
        </WindowTitlebar>
      )}
      <div className="flex min-h-0 flex-1">
        {activity && <ActivityBar {...activity} />}
        {primary && !narrow && (
          <DockPanel
            side="start"
            open={layout.primaryOpen}
            onOpenChange={(primaryOpen) => update({ primaryOpen })}
            size={layout.primaryWidth}
            onSizeChange={(primaryWidth) => update({ primaryWidth })}
          >
            {primary}
          </DockPanel>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {tabs && <WorkspaceTabs {...tabs} />}
          <Main id={tabs?.panelId} className="min-h-0 flex-1 overflow-auto">
            {children}
          </Main>
          {bottom && (
            <BottomPanel
              open={layout.bottomOpen}
              onOpenChange={(bottomOpen) => update({ bottomOpen })}
              size={layout.bottomHeight}
              onSizeChange={(bottomHeight) => update({ bottomHeight })}
            >
              {bottom}
            </BottomPanel>
          )}
        </div>
        {secondary && !narrow && (
          <DockPanel
            side="end"
            open={layout.secondaryOpen}
            onOpenChange={(secondaryOpen) => update({ secondaryOpen })}
            size={layout.secondaryWidth}
            onSizeChange={(secondaryWidth) => update({ secondaryWidth })}
          >
            {secondary}
          </DockPanel>
        )}
      </div>
      {statusBar && <StatusBar>{statusBar}</StatusBar>}
      {narrow && (
        <Sheet open={sheet !== null} onOpenChange={(o) => !o && setSheet(null)}>
          <SheetContent
            side={sheet === "secondary" ? "right" : "left"}
            className="w-72 gap-0 p-0"
            showCloseButton={false}
            aria-describedby={undefined}
          >
            <SheetBar>{sheet && labels[sheet]}</SheetBar>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {sheet === "secondary" ? secondary : primary}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </WindowFrame>
  )
}

type Preset<Required extends keyof WorkspaceShellProps = never> = WorkspaceShellProps & {
  [K in Required]-?: NonNullable<WorkspaceShellProps[K]>
}
/** Title bar, sidebar and status bar. */
export const DesktopAppShell = (p: Preset<"title">) => <WorkspaceShell {...p} />
/** Ribbon, sidebars, tabs and status bar for knowledge tools. */
export const KnowledgeWorkspace = (p: Preset<"activity" | "primary" | "tabs">) => <WorkspaceShell {...p} />
export const SingleSidebarLayout = ({ secondary: _s, activity: _a, ...p }: Preset<"primary">) => (
  <WorkspaceShell {...p} />
)
export const DualSidebarLayout = (p: Preset<"primary" | "secondary">) => (
  <WorkspaceShell open={{ secondary: true }} {...p} />
)
export const ActivityBarLayout = (p: Preset<"activity">) => <WorkspaceShell {...p} />
export const TabbedWorkspace = (p: Preset<"tabs">) => <WorkspaceShell {...p} />
export const EditorWorkspace = (p: Preset<"primary" | "tabs">) => <WorkspaceShell {...p} />
export const InspectorWorkspace = (p: Preset<"secondary">) => (
  <WorkspaceShell open={{ secondary: true }} {...p} />
)
export const TerminalWorkspace = (p: Preset<"bottom">) => <WorkspaceShell open={{ bottom: true }} {...p} />
/** Two to four resizable panes side by side. */
export function MultiPanelWorkspace({
  panes,
  ...p
}: Omit<WorkspaceShellProps, "children"> & { panes: { id: string; content: Slot; minSize?: string }[] }) {
  return (
    <WorkspaceShell {...p}>
      <ResizablePanelGroup orientation="horizontal">
        {panes.map((pane, i) => (
          <React.Fragment key={pane.id}>
            {i > 0 && <ResizableHandle />}
            <ResizablePanel id={pane.id} minSize={pane.minSize ?? "15%"}>
              <div className="size-full overflow-auto">{pane.content}</div>
            </ResizablePanel>
          </React.Fragment>
        ))}
      </ResizablePanelGroup>
    </WorkspaceShell>
  )
}
/** Small always-on-top style surface with a drag region. */
export function FloatingWindowLayout({
  title,
  footer,
  children,
  className,
  ...props
}: Div & { title: Slot; footer?: Slot }) {
  return (
    <WindowFrame
      data-floating
      className={cn("shadow-floating max-h-full w-full max-w-md rounded-lg border", className)}
      {...props}
    >
      <WindowTitlebar title={title} />
      <Main className="min-h-0 flex-1 overflow-auto p-4">{children}</Main>
      {footer && <footer className="flex justify-end gap-2 border-t p-2.5">{footer}</footer>}
    </WindowFrame>
  )
}
export const CompactUtilityWindow = ({
  className,
  ...p
}: React.ComponentProps<typeof FloatingWindowLayout>) => (
  <FloatingWindowLayout className={cn("max-w-xs", className)} {...p} />
)
/** Popup anchored to a tray icon: no title bar, header and footer rows only. */
export function TrayPopupLayout({
  header,
  footer,
  children,
  className,
  ...props
}: Div & { header?: Slot; footer?: Slot }) {
  return (
    <div
      className={cn(
        "bg-popover text-popover-foreground shadow-floating flex max-h-full w-80 flex-col overflow-hidden rounded-lg border text-sm",
        className,
      )}
      {...props}
    >
      {header && (
        <header className="flex min-h-(--k-toolbar) items-center gap-2 border-b px-3">{header}</header>
      )}
      <Main className="min-h-0 flex-1 overflow-auto p-1.5">{children}</Main>
      {footer && <footer className="flex items-center gap-1 border-t p-1.5">{footer}</footer>}
    </div>
  )
}
/** Navigation on the start side, one readable column of settings on the other. */
export function SettingsWindowLayout({
  title,
  navigation,
  children,
  controls,
  className,
  ...props
}: Div & { title?: Slot; navigation: Slot; controls?: boolean }) {
  const x = useText()
  const narrow = useIsMobile()
  const [open, setOpen] = React.useState(false)
  return (
    <div className={cn("bg-background flex size-full min-h-0 flex-col text-sm", className)} {...props}>
      {(title || narrow) && (
        <header className="bg-toolbar flex h-(--k-titlebar) shrink-0 items-center gap-1 border-b px-2">
          {narrow && (
            <IconButton label={x(["Settings sections", "Ayar bölümleri"])} onClick={() => setOpen(true)}>
              <PanelLeftIcon className="rtl:-scale-x-100" />
            </IconButton>
          )}
          <span className="truncate px-1 text-sm font-medium">{title}</span>
          {controls && <WindowControls className="ms-auto" />}
        </header>
      )}
      <div className="flex min-h-0 flex-1">
        {!narrow && <div className="bg-sidebar w-56 shrink-0 overflow-y-auto border-e p-2">{navigation}</div>}
        <Main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-2xl px-6 py-6">{children}</div>
        </Main>
      </div>
      {narrow && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="left"
            className="w-72 gap-0 p-0"
            showCloseButton={false}
            aria-describedby={undefined}
          >
            <SheetBar>{x(["Settings sections", "Ayar bölümleri"])}</SheetBar>
            <div
              className="min-h-0 flex-1 overflow-y-auto p-2"
              role="presentation"
              onClick={(e) => (e.target as Element).closest("button") && setOpen(false)}
            >
              {navigation}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}

/** Header over content. The base of most web applications. */
export function ApplicationShell({
  header,
  footer,
  children,
  className,
  ...props
}: Div & { header: Slot; footer?: Slot }) {
  return (
    <div className={cn("bg-background flex size-full min-h-0 flex-col text-sm", className)} {...props}>
      <header className="bg-toolbar flex min-h-(--k-toolbar) shrink-0 flex-wrap items-center gap-2 border-b px-3 py-1">
        {header}
      </header>
      <Main className="min-h-0 flex-1 overflow-auto">{children}</Main>
      {footer && <footer className="text-muted-foreground border-t px-4 py-3 text-xs">{footer}</footer>}
    </div>
  )
}
/** Collapsible application sidebar (sheet on phones) next to the page. */
export function SidebarApplicationLayout({
  sidebar,
  header,
  children,
  className,
  defaultOpen = true,
}: {
  sidebar: Slot
  header?: Slot
  children: Slot
  className?: string
  defaultOpen?: boolean
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen} className={cn("h-full min-h-0", className)}>
      {sidebar}
      <SidebarInset className="min-h-0 min-w-0">
        <header className="flex min-h-(--k-toolbar) shrink-0 items-center gap-2 border-b px-2 py-1">
          <SidebarTrigger />
          {header}
        </header>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
export function TopNavigationLayout({
  brand,
  navigation,
  actions,
  ...props
}: Omit<React.ComponentProps<typeof ApplicationShell>, "header"> & {
  brand: Slot
  navigation: Slot
  actions?: Slot
}) {
  return (
    <ApplicationShell
      header={
        <>
          <span className="font-medium">{brand}</span>
          {/* On a phone the sections get a row of their own. */}
          <div
            data-scroll-x
            className="order-1 min-w-0 basis-full overflow-x-auto [scrollbar-width:none] sm:order-none sm:flex-1 sm:basis-0"
          >
            {navigation}
          </div>
          <div className="ms-auto flex items-center gap-2">{actions}</div>
        </>
      }
      {...props}
    />
  )
}
/** Title row, then a grid that fills the width without wrapping everything in cards. */
export function DashboardLayout({
  title,
  description,
  actions,
  children,
  className,
  ...props
}: Div & { title: Slot; description?: Slot; actions?: Slot }) {
  return (
    <div className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 p-5", className)} {...props}>
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  )
}
export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: Slot
  description?: Slot
  actions?: Slot
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-start gap-x-4 gap-y-2", className)}>
      <div className="min-w-0 flex-1 basis-60">
        <Text variant="heading" as="h1">
          {title}
        </Text>
        {description && <p className="text-muted-foreground mt-0.5 text-sm text-pretty">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
/** Navigation, article and table of contents. Both side columns drop out as space shrinks. */
export function DocumentationLayout({
  header,
  navigation,
  toc,
  children,
  className,
  ...props
}: Div & { header: Slot; navigation: Slot; toc?: Slot }) {
  return (
    <ApplicationShell header={header} className={className} {...props}>
      <div className="mx-auto flex w-full max-w-6xl">
        <div className="sticky top-0 hidden max-h-[100cqh] w-56 shrink-0 self-start overflow-y-auto border-e p-3 md:block">
          {navigation}
        </div>
        <article className="min-w-0 flex-1 px-6 py-8">{children}</article>
        {toc && <div className="sticky top-0 hidden w-48 shrink-0 self-start p-4 lg:block">{toc}</div>}
      </div>
    </ApplicationShell>
  )
}
export function CenteredFormLayout({ children, footer, className, ...props }: Div & { footer?: Slot }) {
  return (
    <Main
      className={cn(
        "bg-background flex min-h-full flex-col items-center justify-center gap-6 p-6 text-sm",
        className,
      )}
      {...props}
    >
      <div className="w-full max-w-sm">{children}</div>
      {footer && <footer className="text-muted-foreground text-center text-xs">{footer}</footer>}
    </Main>
  )
}
export const AuthenticationLayout = ({
  brand,
  children,
  ...props
}: React.ComponentProps<typeof CenteredFormLayout> & { brand?: Slot }) => (
  <CenteredFormLayout {...props}>
    {brand && <div className="mb-8 flex justify-center">{brand}</div>}
    {children}
  </CenteredFormLayout>
)
/** Form on one half, supporting content on the other; the second half hides on small screens. */
export function SplitScreenLayout({ aside, children, className, ...props }: Div & { aside: Slot }) {
  return (
    <div className={cn("bg-background grid min-h-full text-sm md:grid-cols-2", className)} {...props}>
      <Main className="flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">{children}</div>
      </Main>
      <aside className="bg-surface-recessed hidden flex-col justify-center border-s p-10 md:flex">
        {aside}
      </aside>
    </div>
  )
}
/** List and detail side by side; on phones the detail replaces the list with a way back. */
export function MasterDetailLayout({
  list,
  detail,
  showDetail,
  onBack,
  listLabel,
  className,
  ...props
}: Div & { list: Slot; detail: Slot; showDetail: boolean; onBack: () => void; listLabel: string }) {
  const t = useT()
  const narrow = useIsMobile()
  return (
    <div className={cn("flex size-full min-h-0", className)} {...props}>
      {(!narrow || !showDetail) && (
        <section
          aria-label={listLabel}
          className="w-full shrink-0 overflow-x-hidden overflow-y-auto md:w-72 md:border-e lg:w-80"
        >
          {list}
        </section>
      )}
      {(!narrow || showDetail) && (
        <div className="min-w-0 flex-1 overflow-y-auto">
          {narrow && (
            <div className="border-b p-1.5">
              <IconButton label={t("common.back")} onClick={onBack}>
                <ArrowLeftIcon className="rtl:-scale-x-100" />
              </IconButton>
            </div>
          )}
          {detail}
        </div>
      )}
    </div>
  )
}
export function FullscreenWorkspace({ toolbar, children, className, ...props }: Div & { toolbar?: Slot }) {
  return (
    <div className={cn("bg-background relative size-full overflow-hidden text-sm", className)} {...props}>
      <Main className="size-full overflow-auto">{children}</Main>
      {toolbar && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center *:pointer-events-auto">
          {toolbar}
        </div>
      )}
    </div>
  )
}
/** Columns that stack on phones, pair on tablets and sit side by side on desktops. */
export function ResponsivePanels({
  panels,
  className,
  ...props
}: Omit<Div, "children"> & { panels: { id: string; content: Slot; wide?: boolean }[] }) {
  return (
    <div className={cn("grid content-start md:grid-cols-2 lg:grid-cols-4", className)} {...props}>
      {panels.map((p) => (
        <section key={p.id} className={cn("min-w-0 border-b p-4 md:border-e", p.wide && "md:col-span-2")}>
          {p.content}
        </section>
      ))}
    </div>
  )
}
