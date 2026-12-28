import * as React from "react"
import { BellIcon, FileTextIcon, FolderIcon, GitBranchIcon, SearchIcon, SettingsIcon } from "lucide-react"
import {
  AccountSwitcher,
  ActivityBar,
  BottomPanel,
  BreadcrumbBar,
  CloseButton,
  CollapsiblePanel,
  CommandPalette,
  createWebPreviewAdapter,
  DockPanel,
  FileTree,
  FloatingToolbar,
  GlobalSearch,
  InlineRename,
  InspectorPanel,
  MaximizeButton,
  MinimizeButton,
  OutlineTree,
  PanelActions,
  PanelHeader,
  PanelTabs,
  PanelToolbar,
  PrimarySidebar,
  PropertiesPanel,
  PropertyGrid,
  QuickSwitcher,
  RestoreButton,
  Ribbon,
  SearchHighlight,
  SecondarySidebar,
  Shortcut,
  ShortcutRecorder,
  SidebarItem,
  SidebarSection,
  SplitPane,
  StatusBar,
  StatusBarItem,
  TreeContextMenu,
  TreeIndent,
  TreeView,
  VirtualTree,
  WindowControls,
  WindowDragRegion,
  WindowFrame,
  WindowMenu,
  WindowProvider,
  WindowStateIndicator,
  WindowTitlebar,
  WorkspaceSwitcher,
  WorkspaceTabs,
  type TreeNode,
  type WorkspaceTab,
} from "@kaiwen-ui/desktop"
import {
  Button,
  ContextMenuItem,
  IconButton,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@kaiwen-ui/web"
import { Embedded } from "@kaiwen-ui/templates"

const files: TreeNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "app", name: "app.tsx" },
      { id: "main", name: "main.tsx" },
    ],
  },
  { id: "readme", name: "README.md" },
]
const many: TreeNode[] = Array.from({ length: 50 }, (_, d) => ({
  id: `d${d}`,
  name: `folder-${d + 1}`,
  children: Array.from({ length: 100 }, (_, f) => ({ id: `f${d * 100 + f}`, name: `note-${f + 1}.md` })),
}))
const activities = [
  { id: "files", label: "Files", icon: <FolderIcon />, shortcut: "mod+shift+e" },
  { id: "search", label: "Search", icon: <SearchIcon /> },
  { id: "alerts", label: "Alerts", icon: <BellIcon />, badge: 3 },
]
const workspaces = [
  { id: "atlas", name: "Atlas", description: "Design system" },
  { id: "beacon", name: "Beacon", description: "Mobile app" },
]

export const WindowProviderExample = () => (
  <WindowProvider adapter={createWebPreviewAdapter()}>
    <div className="overflow-hidden rounded-lg border">
      <WindowTitlebar title="Atlas" />
      <p className="text-muted-foreground p-4 text-sm">
        The title bar uses the adapter of the provider: Tauri, Electron or this browser preview.
      </p>
    </div>
  </WindowProvider>
)
export const WindowFrameExample = () => (
  <WindowFrame className="h-56 rounded-lg border">
    <WindowTitlebar title="Atlas" icon={<FileTextIcon />} />
    <p className="flex-1 p-4 text-sm">We ship on Thursday. The notes go out in the morning.</p>
    <StatusBar>
      <StatusBarItem icon={<GitBranchIcon />}>main</StatusBarItem>
      <StatusBarItem align="end">Saved</StatusBarItem>
    </StatusBar>
  </WindowFrame>
)
export const WindowTitlebarExample = () => (
  <div className="overflow-hidden rounded-lg border">
    <WindowTitlebar title="roadmap.md" icon={<FileTextIcon />} />
    <div className="h-24" />
  </div>
)
export const WindowControlsExample = () => <WindowControls />
export const WindowDragRegionExample = () => (
  <WindowDragRegion className="bg-muted text-muted-foreground flex h-10 items-center justify-center rounded-md text-xs">
    Drag here to move the window
  </WindowDragRegion>
)
export const WindowMenuExample = () => (
  <WindowMenu>
    <MenubarMenu>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>New window</MenubarItem>
        <MenubarItem>Open folder</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu>
      <MenubarTrigger>Edit</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>Undo</MenubarItem>
        <MenubarItem>Redo</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu>
      <MenubarTrigger>View</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>Zoom in</MenubarItem>
        <MenubarItem>Zoom out</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
  </WindowMenu>
)
export const WindowStateIndicatorExample = () => <WindowStateIndicator />
export const MinimizeButtonExample = () => <MinimizeButton />
export const MaximizeButtonExample = () => <MaximizeButton />
export const RestoreButtonExample = () => <RestoreButton />
export const CloseButtonExample = () => <CloseButton />
export const TreeViewExample = () => {
  const [id, setId] = React.useState("app")
  return (
    <TreeView
      label="Files"
      nodes={files}
      defaultExpanded={["src"]}
      selected={id}
      onSelect={(n) => setId(n.id)}
    />
  )
}
export function FileTreeExample() {
  const [nodes, setNodes] = React.useState(files)
  const rename = (list: TreeNode[], id: string, name: string): TreeNode[] =>
    list.map((n) =>
      n.id === id ? { ...n, name } : { ...n, children: n.children && rename(n.children, id, name) },
    )
  return (
    <FileTree
      label="Files"
      nodes={nodes}
      defaultExpanded={["src"]}
      onRename={(id, name) => setNodes(rename(nodes, id, name))}
      contextMenu={() => <ContextMenuItem>Open to the side</ContextMenuItem>}
    />
  )
}
export function VirtualTreeExample() {
  const [selected, setSelected] = React.useState("f0")
  return (
    <div className="h-64 rounded-lg border p-1">
      <VirtualTree
        label="5,000 files"
        nodes={many}
        defaultExpanded={["d0"]}
        selected={selected}
        onSelect={(n) => setSelected(n.id)}
      />
    </div>
  )
}
export const OutlineTreeExample = () => (
  <OutlineTree
    label="Outline"
    headings={[
      { id: "a", text: "Overview", level: 1 },
      { id: "b", text: "Goals", level: 2 },
      { id: "c", text: "Risks", level: 2 },
    ]}
  />
)
export const TreeIndentExample = () => (
  <div className="text-sm">
    {["src", "routes", "home.tsx"].map((name, level) => (
      <div key={name} className="flex h-7 items-center">
        <TreeIndent level={level} />
        {name}
      </div>
    ))}
  </div>
)
export const TreeContextMenuExample = () => (
  <TreeView
    label="Files"
    nodes={files}
    contextMenu={(node) => (
      <TreeContextMenu>
        <ContextMenuItem>Copy path of {node.name}</ContextMenuItem>
      </TreeContextMenu>
    )}
  />
)
export const InlineRenameExample = () => {
  const [name, setName] = React.useState("roadmap.md")
  return <InlineRename value={name} onCommit={setName} onCancel={() => {}} />
}
export const SearchHighlightExample = () => (
  <ul className="grid gap-2 text-sm">
    {["Release checklist", "Check the sync server", "Interview notes: checkout"].map((text) => (
      <li key={text}>
        <SearchHighlight text={text} query="check" />
      </li>
    ))}
  </ul>
)
export const ActivityBarExample = () => {
  const [id, setId] = React.useState("files")
  return (
    <div className="flex h-56 w-fit">
      <ActivityBar
        items={activities}
        value={id}
        onValueChange={setId}
        footer={
          <IconButton label="Settings">
            <SettingsIcon />
          </IconButton>
        }
      />
    </div>
  )
}
export const RibbonExample = () => {
  const [id, setId] = React.useState("files")
  return (
    <div className="flex h-56 w-fit">
      <Ribbon items={activities} value={id} onValueChange={setId} />
    </div>
  )
}
export function PrimarySidebarExample() {
  const [page, setPage] = React.useState("Release plan")
  return (
    <div className="h-64 overflow-hidden rounded-lg border">
      <PrimarySidebar label="Notes" header={<span className="px-1 text-xs font-medium">Notes</span>}>
        {["Release plan", "Interview notes", "Roadmap", "Ideas"].map((n) => (
          <SidebarItem key={n} active={n === page} icon={<FileTextIcon />} onClick={() => setPage(n)}>
            {n}
          </SidebarItem>
        ))}
      </PrimarySidebar>
    </div>
  )
}
export const SecondarySidebarExample = () => (
  <div className="h-64 overflow-hidden rounded-lg border">
    <SecondarySidebar
      label="Outline"
      header={<span className="px-1 text-xs font-medium">Outline</span>}
      footer={<span className="text-muted-foreground px-1.5 text-xs">412 words</span>}
    >
      <SidebarItem active>Goals</SidebarItem>
      <SidebarItem>Steps</SidebarItem>
      <SidebarItem>Risks</SidebarItem>
    </SecondarySidebar>
  </div>
)
export const SidebarSectionExample = () => (
  <div className="bg-sidebar rounded-lg border px-2">
    <SidebarSection title="Pinned">
      <SidebarItem active icon={<FileTextIcon />}>
        Release plan
      </SidebarItem>
      <SidebarItem icon={<FileTextIcon />}>Interview notes</SidebarItem>
    </SidebarSection>
    <SidebarSection title="Projects" defaultOpen={false}>
      <SidebarItem icon={<FolderIcon />}>Atlas</SidebarItem>
    </SidebarSection>
  </div>
)
export function SidebarItemExample() {
  const [page, setPage] = React.useState("Drafts")
  return (
    <div className="bg-sidebar flex flex-col gap-0.5 rounded-lg border p-2">
      {[
        ["Drafts", 4],
        ["Published", 18],
        ["Archive", 0],
      ].map(([name, count]) => (
        <SidebarItem
          key={name}
          active={name === page}
          icon={<FileTextIcon />}
          trailing={count || undefined}
          onClick={() => setPage(String(name))}
        >
          {name}
        </SidebarItem>
      ))}
    </div>
  )
}
export function WorkspaceTabsExample() {
  const [tabs, setTabs] = React.useState<WorkspaceTab[]>([
    { id: "a", title: "roadmap.md", dirty: true },
    { id: "b", title: "notes.md" },
  ])
  const [value, setValue] = React.useState("a")
  return (
    <div className="w-full">
      <WorkspaceTabs
        panelId="editor"
        tabs={tabs}
        value={value}
        onValueChange={setValue}
        onReorder={setTabs}
        onClose={(id) => setTabs(tabs.filter((t) => t.id !== id))}
      />
      <div id="editor" role="tabpanel" aria-label="Editor" className="p-3 text-sm">
        {tabs.find((t) => t.id === value)?.title ?? "No open file"}
      </div>
    </div>
  )
}
export const WorkspaceSwitcherExample = () => {
  const [id, setId] = React.useState("atlas")
  return (
    <div className="w-56">
      <WorkspaceSwitcher label="Workspace" options={workspaces} value={id} onValueChange={setId} />
    </div>
  )
}
export const AccountSwitcherExample = () => {
  const [id, setId] = React.useState("ada")
  return (
    <div className="w-56">
      <AccountSwitcher
        label="Account"
        options={[
          { id: "ada", name: "Ada" },
          { id: "deniz", name: "Deniz" },
        ]}
        value={id}
        onValueChange={setId}
      />
    </div>
  )
}
export const BreadcrumbBarExample = () => (
  <BreadcrumbBar
    items={[
      { id: "notes", label: "Notes" },
      { id: "2026", label: "2026" },
      { id: "roadmap", label: "roadmap.md" },
    ]}
    onNavigate={() => {}}
  />
)
export const StatusBarExample = () => (
  <div className="overflow-hidden rounded-lg border">
    <div className="h-20" />
    <StatusBar>
      <StatusBarItem icon={<GitBranchIcon />}>main</StatusBarItem>
      <StatusBarItem icon={<BellIcon />} onClick={() => {}}>
        2 problems
      </StatusBarItem>
      <StatusBarItem align="end">Ln 12, Col 4</StatusBarItem>
    </StatusBar>
  </div>
)
export const StatusBarItemExample = () => (
  <StatusBar className="rounded-lg border">
    <StatusBarItem>Saved</StatusBarItem>
    <StatusBarItem icon={<GitBranchIcon />} onClick={() => {}}>
      main
    </StatusBarItem>
    <StatusBarItem align="end" onClick={() => {}}>
      UTF-8
    </StatusBarItem>
  </StatusBar>
)
export const DockPanelExample = () => {
  const [size, setSize] = React.useState(240)
  const [open, setOpen] = React.useState(true)
  return (
    <div className="flex h-56 overflow-hidden rounded-lg border">
      <DockPanel side="start" open={open} onOpenChange={setOpen} size={size} onSizeChange={setSize}>
        <p className="p-3 text-sm">Drag the edge, or focus it and use the arrow keys.</p>
      </DockPanel>
      <p className="text-muted-foreground p-3 text-sm">Editor</p>
    </div>
  )
}
export const CollapsiblePanelExample = () => {
  const [size, setSize] = React.useState(240)
  const [open, setOpen] = React.useState(true)
  return (
    <div className="flex h-56 overflow-hidden rounded-lg border">
      <CollapsiblePanel side="start" open={open} onOpenChange={setOpen} size={size} onSizeChange={setSize}>
        <div className="p-2">
          <FileTree label="Files" nodes={files} defaultExpanded={["src"]} />
        </div>
      </CollapsiblePanel>
      <div className="p-2">
        <Button variant="outline" size="sm" onClick={() => setOpen(!open)}>
          {open ? "Hide files" : "Show files"}
        </Button>
      </div>
    </div>
  )
}
export const BottomPanelExample = () => {
  const [size, setSize] = React.useState(112)
  return (
    <div className="flex h-64 flex-col overflow-hidden rounded-lg border">
      <p className="flex-1 p-3 text-sm">Editor</p>
      <BottomPanel open size={size} onSizeChange={setSize}>
        <PanelHeader title="Terminal" />
        <p className="p-3 font-mono text-xs">$ pnpm test</p>
      </BottomPanel>
    </div>
  )
}
export const SplitPaneExample = () => (
  <div className="h-56 overflow-hidden rounded-lg border">
    <SplitPane>
      <pre className="p-3 font-mono text-xs"># Release plan</pre>
      <p className="p-3 text-lg font-semibold">Release plan</p>
    </SplitPane>
  </div>
)
export const PanelHeaderExample = () => (
  <div className="overflow-hidden rounded-lg border">
    <PanelHeader title="Outline" onClose={() => {}} />
    <p className="text-muted-foreground p-3 text-sm">Headings of the open note appear here.</p>
  </div>
)
export const PanelActionsExample = () => (
  <div className="overflow-hidden rounded-lg border">
    <PanelHeader title="Files">
      <PanelActions>
        <IconButton label="Search">
          <SearchIcon />
        </IconButton>
        <IconButton label="Settings">
          <SettingsIcon />
        </IconButton>
      </PanelActions>
    </PanelHeader>
    <div className="p-1">
      <FileTree label="Files" nodes={files} />
    </div>
  </div>
)
export const PanelToolbarExample = () => (
  <div className="overflow-hidden rounded-lg border">
    <PanelToolbar>
      <IconButton label="Search">
        <SearchIcon />
      </IconButton>
      <IconButton label="New folder">
        <FolderIcon />
      </IconButton>
      <IconButton label="Settings">
        <SettingsIcon />
      </IconButton>
    </PanelToolbar>
    <p className="text-muted-foreground p-3 text-sm">Files</p>
  </div>
)
export const PanelTabsExample = () => {
  const [tab, setTab] = React.useState("terminal")
  return (
    <div className="h-44 overflow-hidden rounded-lg border">
      <PanelTabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: "terminal", label: "Terminal" },
          { id: "problems", label: "Problems" },
          { id: "output", label: "Output" },
        ]}
      >
        <p className="p-3 font-mono text-xs">
          {{ terminal: "$ pnpm test", problems: "No problems", output: "Built in 1.2 s" }[tab]}
        </p>
      </PanelTabs>
    </div>
  )
}
export const InspectorPanelExample = () => (
  <div className="h-56 overflow-hidden rounded-lg border">
    <InspectorPanel title="Selection">
      <PropertyGrid
        rows={[
          { id: "name", label: "Name", value: "Save button" },
          { id: "width", label: "Width", value: "128 px" },
          { id: "state", label: "State", value: "Default" },
        ]}
      />
    </InspectorPanel>
  </div>
)
export const PropertiesPanelExample = () => (
  <div className="overflow-hidden rounded-lg border">
    <PropertiesPanel
      title="Properties"
      groups={[
        {
          title: "File",
          rows: [
            { id: "type", label: "Type", value: "Markdown" },
            { id: "size", label: "Size", value: "4 KB" },
          ],
        },
        {
          title: "History",
          rows: [
            { id: "created", label: "Created", value: "2 March 2026" },
            { id: "changed", label: "Changed", value: "12 March 2026" },
          ],
        },
      ]}
    />
  </div>
)
export const PropertyGridExample = () => (
  <PropertyGrid
    rows={[
      { id: "status", label: "Status", value: "Draft" },
      { id: "owner", label: "Owner", value: "Ada" },
      { id: "due", label: "Due", value: "Thursday" },
      { id: "tag", label: "Tag", value: "Planning" },
    ]}
  />
)
export const FloatingToolbarExample = () => (
  <Embedded>
    <FloatingToolbar aria-label="Selection" className="static">
      <IconButton label="Search">
        <SearchIcon />
      </IconButton>
      <IconButton label="Settings">
        <SettingsIcon />
      </IconButton>
    </FloatingToolbar>
  </Embedded>
)
export const CommandPaletteExample = () => {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open palette
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        commands={[
          { id: "new", label: "New note", shortcut: "mod+n", run: () => {} },
          { id: "theme", label: "Switch theme", run: () => {} },
        ]}
      />
    </>
  )
}
export const QuickSwitcherExample = () => {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open file
      </Button>
      <QuickSwitcher
        open={open}
        onOpenChange={setOpen}
        onSelect={() => setOpen(false)}
        items={[
          { id: "a", label: "roadmap.md" },
          { id: "b", label: "notes.md" },
        ]}
      />
    </>
  )
}
export const GlobalSearchExample = () => <GlobalSearch onOpen={() => {}} />
export const ShortcutExample = () => (
  <ul className="grid gap-2 text-sm">
    {[
      ["Command palette", "mod+shift+p"],
      ["Search", "mod+k"],
      ["Rename", "f2"],
    ].map(([label, keys]) => (
      <li key={keys} className="flex items-center justify-between gap-10">
        {label}
        <Shortcut keys={keys!} />
      </li>
    ))}
  </ul>
)
export const ShortcutRecorderExample = () => {
  const [keys, setKeys] = React.useState("mod+k")
  return <ShortcutRecorder label="Open palette" value={keys} onValueChange={setKeys} />
}
