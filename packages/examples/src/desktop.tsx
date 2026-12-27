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
} from "@kaiwen/ui-desktop"
import {
  Button,
  ContextMenuItem,
  IconButton,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@kaiwen/ui"
import { Embedded } from "@kaiwen/ui-templates"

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
    <WindowTitlebar title="Atlas" />
  </WindowProvider>
)
export const WindowFrameExample = () => (
  <WindowFrame className="h-40">
    <WindowTitlebar title="Atlas" />
    <p className="p-3 text-sm">Document</p>
  </WindowFrame>
)
export const WindowTitlebarExample = () => <WindowTitlebar title="Atlas" icon={<FileTextIcon />} />
export const WindowControlsExample = () => <WindowControls />
export const WindowDragRegionExample = () => (
  <WindowDragRegion className="bg-muted text-muted-foreground h-8 rounded-md px-3 text-xs leading-8">
    Drag to move the window
  </WindowDragRegion>
)
export const WindowMenuExample = () => (
  <WindowMenu>
    <MenubarMenu>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>New window</MenubarItem>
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
export const VirtualTreeExample = () => (
  <VirtualTree
    label="Files"
    className="h-48"
    nodes={Array.from({ length: 5000 }, (_, i) => ({ id: `f${i}`, name: `file-${i}.md` }))}
  />
)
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
  <div className="flex h-6 items-center text-sm">
    <TreeIndent level={2} />
    Nested item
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
  <p className="text-sm">
    <SearchHighlight text="Release checklist" query="check" />
  </p>
)
export const ActivityBarExample = () => {
  const [id, setId] = React.useState("files")
  return (
    <div className="flex h-56">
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
    <div className="flex h-56">
      <Ribbon items={activities} value={id} onValueChange={setId} />
    </div>
  )
}
export const PrimarySidebarExample = () => (
  <div className="h-48 w-56">
    <PrimarySidebar label="Files" header="Files">
      <SidebarItem active icon={<FileTextIcon />}>
        roadmap.md
      </SidebarItem>
    </PrimarySidebar>
  </div>
)
export const SecondarySidebarExample = () => (
  <div className="h-48 w-56">
    <SecondarySidebar label="Outline" header="Outline">
      <SidebarItem>Goals</SidebarItem>
    </SecondarySidebar>
  </div>
)
export const SidebarSectionExample = () => (
  <SidebarSection title="Pinned" className="w-56">
    <SidebarItem icon={<FileTextIcon />}>roadmap.md</SidebarItem>
  </SidebarSection>
)
export const SidebarItemExample = () => (
  <div className="w-56">
    <SidebarItem active icon={<FileTextIcon />} trailing="4">
      Drafts
    </SidebarItem>
  </div>
)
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
  <StatusBar>
    <StatusBarItem icon={<GitBranchIcon />}>main</StatusBarItem>
    <StatusBarItem align="end">Ln 12, Col 4</StatusBarItem>
  </StatusBar>
)
export const StatusBarItemExample = () => (
  <StatusBar>
    <StatusBarItem onClick={() => {}}>UTF-8</StatusBarItem>
  </StatusBar>
)
export const DockPanelExample = () => {
  const [size, setSize] = React.useState(200)
  const [open, setOpen] = React.useState(true)
  return (
    <div className="flex h-40 rounded-md border">
      <DockPanel side="start" open={open} onOpenChange={setOpen} size={size} onSizeChange={setSize}>
        <p className="p-3 text-sm">Drag the edge, or focus it and use the arrow keys.</p>
      </DockPanel>
    </div>
  )
}
export const CollapsiblePanelExample = () => {
  const [size, setSize] = React.useState(200)
  const [open, setOpen] = React.useState(true)
  return (
    <div className="flex h-40 rounded-md border">
      <CollapsiblePanel side="start" open={open} onOpenChange={setOpen} size={size} onSizeChange={setSize}>
        <p className="p-3 text-sm">Files</p>
      </CollapsiblePanel>
      <Button variant="ghost" size="sm" onClick={() => setOpen(!open)}>
        Toggle
      </Button>
    </div>
  )
}
export const BottomPanelExample = () => {
  const [size, setSize] = React.useState(96)
  return (
    <div className="flex h-48 flex-col rounded-md border">
      <p className="flex-1 p-3 text-sm">Editor</p>
      <BottomPanel open size={size} onSizeChange={setSize}>
        <p className="p-3 font-mono text-xs">$ pnpm test</p>
      </BottomPanel>
    </div>
  )
}
export const SplitPaneExample = () => (
  <SplitPane className="h-32 rounded-md border">
    <p className="p-3 text-sm">Source</p>
    <p className="p-3 text-sm">Preview</p>
  </SplitPane>
)
export const PanelHeaderExample = () => <PanelHeader title="Outline" onClose={() => {}} />
export const PanelActionsExample = () => (
  <PanelHeader title="Files">
    <PanelActions>
      <IconButton label="Search">
        <SearchIcon />
      </IconButton>
    </PanelActions>
  </PanelHeader>
)
export const PanelToolbarExample = () => (
  <PanelToolbar>
    <IconButton label="Search">
      <SearchIcon />
    </IconButton>
    <IconButton label="Settings">
      <SettingsIcon />
    </IconButton>
  </PanelToolbar>
)
export const PanelTabsExample = () => {
  const [tab, setTab] = React.useState("terminal")
  return (
    <div className="h-32 w-full">
      <PanelTabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: "terminal", label: "Terminal" },
          { id: "problems", label: "Problems" },
        ]}
      >
        <p className="p-3 text-sm">{tab === "terminal" ? "Ready" : "No problems"}</p>
      </PanelTabs>
    </div>
  )
}
export const InspectorPanelExample = () => (
  <div className="h-40 w-64">
    <InspectorPanel title="Selection">
      <p className="p-3 text-sm">Nothing selected</p>
    </InspectorPanel>
  </div>
)
export const PropertiesPanelExample = () => (
  <div className="w-72">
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
      ]}
    />
  </div>
)
export const PropertyGridExample = () => (
  <PropertyGrid
    className="w-72"
    rows={[
      { id: "status", label: "Status", value: "Draft" },
      { id: "owner", label: "Owner", value: "Ada" },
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
export const GlobalSearchExample = () => <GlobalSearch className="w-64" onOpen={() => {}} />
export const ShortcutExample = () => <Shortcut keys="mod+shift+p" />
export const ShortcutRecorderExample = () => {
  const [keys, setKeys] = React.useState("mod+k")
  return <ShortcutRecorder label="Open palette" value={keys} onValueChange={setKeys} />
}
