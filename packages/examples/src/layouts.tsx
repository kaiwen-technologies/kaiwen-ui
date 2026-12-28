import * as React from "react"
import {
  BellIcon,
  BoldIcon,
  CheckIcon,
  FileCodeIcon,
  FileTextIcon,
  FolderIcon,
  GitBranchIcon,
  HomeIcon,
  ItalicIcon,
  MailIcon,
  PauseIcon,
  SearchIcon,
  SettingsIcon,
  SkipForwardIcon,
  SquareIcon,
  TypeIcon,
  UsersIcon,
} from "lucide-react"
import {
  Button,
  IconButton,
  Input,
  KaiwenLogo,
  Progress,
  Prose,
  Separator,
  Switch,
  Text,
  Textarea,
} from "@kaiwen-ui/web"
import {
  FileTree,
  OutlineTree,
  PanelHeader,
  PrimarySidebar,
  PropertyGrid,
  SecondarySidebar,
  SidebarItem,
  SidebarSection,
  StatusBarItem,
  type TreeNode,
  type WorkspaceTab,
} from "@kaiwen-ui/desktop"
import {
  ActivityBarLayout,
  ActivityFeed,
  ApplicationHeader,
  ApplicationShell,
  ApplicationSidebar,
  AuthenticationLayout,
  CenteredFormLayout,
  ChartPanel,
  CompactUtilityWindow,
  DashboardLayout,
  DesktopAppShell,
  DocumentationLayout,
  DualSidebarLayout,
  EditorWorkspace,
  Embedded,
  FloatingWindowLayout,
  FullscreenWorkspace,
  InspectorWorkspace,
  KnowledgeWorkspace,
  LoginForm,
  Main,
  MasterDetailLayout,
  MultiPanelWorkspace,
  OtpForm,
  PageHeader,
  ResponsivePanels,
  SettingsNavigation,
  SettingsRow,
  SettingsSection,
  SettingsWindowLayout,
  SidebarApplicationLayout,
  SingleSidebarLayout,
  SplitScreenLayout,
  StatisticsRow,
  TabbedWorkspace,
  TerminalWorkspace,
  TopNavigation,
  TopNavigationLayout,
  TrayPopupLayout,
  WorkspaceShell,
  type Metric,
  type NavGroup,
} from "@kaiwen-ui/templates"

const now = Date.UTC(2026, 2, 12, 13, 45)
const files: TreeNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "app", name: "app.tsx" },
      { id: "theme", name: "theme.ts" },
      { id: "routes", name: "routes", children: [{ id: "home", name: "home.tsx" }] },
    ],
  },
  { id: "package", name: "package.json" },
  { id: "readme", name: "README.md" },
]
const explorer = (
  <PrimarySidebar label="Files" header={<span className="px-1 text-xs font-medium">Files</span>}>
    <FileTree label="Files" nodes={files} defaultExpanded={["src"]} selected="theme" />
  </PrimarySidebar>
)
const notes = (
  <PrimarySidebar label="Notes" header={<span className="px-1 text-xs font-medium">Notes</span>}>
    <SidebarSection title="Pinned">
      <SidebarItem active icon={<FileTextIcon />}>
        Release plan
      </SidebarItem>
      <SidebarItem icon={<FileTextIcon />}>Interview notes</SidebarItem>
    </SidebarSection>
    <SidebarSection title="Projects">
      <SidebarItem icon={<FolderIcon />} trailing="12">
        Atlas
      </SidebarItem>
      <SidebarItem icon={<FolderIcon />} trailing="4">
        Beacon
      </SidebarItem>
    </SidebarSection>
  </PrimarySidebar>
)
const outline = (
  <SecondarySidebar label="Outline" header={<span className="px-1 text-xs font-medium">Outline</span>}>
    <OutlineTree
      label="Outline"
      headings={[
        { id: "goal", text: "Goal", level: 1 },
        { id: "steps", text: "Steps", level: 1 },
        { id: "checks", text: "Checks", level: 2 },
        { id: "risks", text: "Risks", level: 1 },
      ]}
    />
  </SecondarySidebar>
)
const article = (
  <Prose className="mx-auto max-w-prose px-6 py-5">
    <h2>Release plan</h2>
    <p>We ship on Thursday. The notes go out in the morning, the build follows after the last check.</p>
    <h3>Steps</h3>
    <ul>
      <li>Freeze the branch on Wednesday</li>
      <li>Read the notes together with Deniz</li>
      <li>Publish, then watch the error rate for an hour</li>
    </ul>
    <h3>Risks</h3>
    <p>The sync server is slower than usual. If it stays that way we move the release to Friday.</p>
  </Prose>
)
const code = (
  <pre className="p-4 font-mono text-xs leading-relaxed">{`export const theme = {
  name: "Atlas",
  density: "compact",
  radius: 6,
  accent: "slate",
}
`}</pre>
)
const activities = [
  { id: "files", label: "Files", icon: <FolderIcon /> },
  { id: "search", label: "Search", icon: <SearchIcon /> },
  { id: "changes", label: "Changes", icon: <GitBranchIcon />, badge: 3 },
]
const status = (
  <>
    <StatusBarItem icon={<GitBranchIcon />}>main</StatusBarItem>
    <StatusBarItem icon={<CheckIcon />}>No problems</StatusBarItem>
    <StatusBarItem align="end">Ln 6, Col 12</StatusBarItem>
  </>
)
const openTabs: WorkspaceTab[] = [
  { id: "theme", title: "theme.ts", icon: <FileCodeIcon />, dirty: true },
  { id: "app", title: "app.tsx", icon: <FileCodeIcon /> },
  { id: "readme", title: "README.md", icon: <FileTextIcon /> },
]
const groups: NavGroup[] = [
  {
    id: "main",
    label: "Workspace",
    items: [
      { id: "home", label: ["Home", "Ana sayfa"], icon: <HomeIcon /> },
      { id: "inbox", label: ["Inbox", "Gelen kutusu"], icon: <MailIcon />, badge: 4 },
      { id: "members", label: ["Members", "Üyeler"], icon: <UsersIcon /> },
      { id: "settings", label: ["Settings", "Ayarlar"], icon: <SettingsIcon /> },
    ],
  },
]
const metrics: Metric[] = [
  { id: "runs", label: ["Runs", "Çalıştırma"], value: "1,284", change: 0.12, upIsGood: true },
  { id: "errors", label: ["Errors", "Hata"], value: "12", change: -0.3, upIsGood: false },
  { id: "time", label: ["Median time", "Ortanca süre"], value: "42 s", change: -0.08, upIsGood: false },
  { id: "cost", label: ["Cost", "Maliyet"], value: "$18.20" },
]
const runs = [
  { day: "Mon", runs: 162, errors: 3 },
  { day: "Tue", runs: 201, errors: 1 },
  { day: "Wed", runs: 184, errors: 4 },
  { day: "Thu", runs: 246, errors: 2 },
  { day: "Fri", runs: 228, errors: 1 },
  { day: "Sat", runs: 121, errors: 1 },
  { day: "Sun", runs: 142, errors: 0 },
]
const chart = (
  <ChartPanel
    title={["Runs per day", "Günlük çalıştırma"]}
    index="day"
    data={runs}
    series={[{ key: "runs", label: ["Runs", "Çalıştırma"] }]}
    height={170}
  />
)
const feed = (
  <ActivityFeed
    now={now}
    items={[
      {
        id: "1",
        actor: "Ada",
        text: ["changed the roadmap", "yol haritasını değiştirdi"],
        at: now - 300_000,
      },
      { id: "2", actor: "Deniz", text: ["invited two people", "iki kişi davet etti"], at: now - 3_600_000 },
      { id: "3", actor: "Mert", text: ["closed 4 issues", "4 kayıt kapattı"], at: now - 9_000_000 },
    ]}
  />
)

export function ActivityBarLayoutExample() {
  const [value, setValue] = React.useState("files")
  return (
    <ActivityBarLayout
      title="Atlas"
      activity={{ items: activities, value, onValueChange: setValue }}
      primary={explorer}
      statusBar={status}
    >
      {code}
    </ActivityBarLayout>
  )
}
export const ApplicationShellExample = () => (
  <ApplicationShell
    header={
      <ApplicationHeader
        brand="Atlas"
        actions={
          <>
            <IconButton label="Notifications">
              <BellIcon />
            </IconButton>
            <Button size="sm">New note</Button>
          </>
        }
      />
    }
    footer="Synced 2 minutes ago"
  >
    {article}
  </ApplicationShell>
)
export const AuthenticationLayoutExample = () => (
  <AuthenticationLayout
    brand={
      <span className="flex items-center gap-2 font-medium">
        <KaiwenLogo aria-hidden className="h-5" />
        Atlas
      </span>
    }
  >
    <div className="grid gap-6">
      <div className="grid gap-1">
        <Text variant="title" as="h1">
          Welcome back
        </Text>
        <Text variant="secondary">Sign in to continue to your workspace.</Text>
      </div>
      <LoginForm
        onSubmit={(v) =>
          v.password === "wrong" ? { error: ["Wrong password.", "Parola yanlış."] } : undefined
        }
      />
      <div className="text-muted-foreground flex items-center gap-3 text-xs">
        <Separator className="flex-1" />
        or
        <Separator className="flex-1" />
      </div>
      <Button variant="outline">Continue with single sign-on</Button>
      <Text variant="secondary" className="text-center">
        New here?{" "}
        <a href="#register" className="text-foreground underline underline-offset-4">
          Create an account
        </a>
      </Text>
    </div>
  </AuthenticationLayout>
)
export const CenteredFormLayoutExample = () => (
  <CenteredFormLayout>
    <div className="grid gap-5">
      <div className="grid gap-1">
        <Text variant="title" as="h1">
          Check your email
        </Text>
        <Text variant="secondary">We sent a six-digit code to ada@example.com.</Text>
      </div>
      <OtpForm onSubmit={() => {}} />
    </div>
  </CenteredFormLayout>
)
export const CompactUtilityWindowExample = () => (
  <CompactUtilityWindow
    title="Quick note"
    footer={
      <>
        <Button size="sm" variant="ghost">
          Discard
        </Button>
        <Button size="sm">Save</Button>
      </>
    }
  >
    <Textarea aria-label="Note" rows={4} defaultValue="Ask Deniz about the sync server." />
  </CompactUtilityWindow>
)
export const DashboardLayoutExample = () => (
  <DashboardLayout title="Overview" description="Last 7 days" actions={<Button size="sm">Export</Button>}>
    <StatisticsRow metrics={metrics} />
    {chart}
    {feed}
  </DashboardLayout>
)
export const DesktopAppShellExample = () => (
  <DesktopAppShell title="Atlas" primary={notes} statusBar={status}>
    {article}
  </DesktopAppShell>
)
export const DocumentationLayoutExample = () => (
  <DocumentationLayout
    header={
      <ApplicationHeader
        brand="Atlas Docs"
        actions={<Input type="search" aria-label="Search" placeholder="Search" className="w-48" />}
      />
    }
    navigation={
      <nav aria-label="Pages" className="grid gap-0.5 p-2">
        <SidebarItem active>Release plan</SidebarItem>
        <SidebarItem>Install</SidebarItem>
        <SidebarItem>Theming</SidebarItem>
        <SidebarItem>Keyboard shortcuts</SidebarItem>
      </nav>
    }
    toc={
      <ul className="text-muted-foreground grid gap-1.5 p-3 text-xs">
        <li className="text-foreground">Steps</li>
        <li>Risks</li>
      </ul>
    }
  >
    {article}
  </DocumentationLayout>
)
export const DualSidebarLayoutExample = () => (
  <DualSidebarLayout title="Atlas" primary={notes} secondary={outline}>
    {article}
  </DualSidebarLayout>
)
export function EditorWorkspaceExample() {
  const [tabs, setTabs] = React.useState(openTabs)
  const [value, setValue] = React.useState("theme")
  return (
    <EditorWorkspace
      title="Atlas"
      primary={explorer}
      tabs={{
        tabs,
        value,
        onValueChange: setValue,
        onReorder: setTabs,
        onClose: (id) => setTabs(tabs.filter((t) => t.id !== id)),
      }}
      statusBar={status}
    >
      {code}
    </EditorWorkspace>
  )
}
export const EmbeddedExample = () => (
  <Embedded>
    <div className="overflow-hidden rounded-lg border">
      <p className="text-muted-foreground bg-toolbar border-b px-3 py-2 text-xs">
        A page shown inside another page keeps one main landmark
      </p>
      <Main className="p-4 text-sm">This area is a plain element here, and a main landmark on its own.</Main>
    </div>
  </Embedded>
)
export const FloatingWindowLayoutExample = () => (
  <FloatingWindowLayout title="Now playing">
    <div className="grid gap-3">
      <div className="grid">
        <Text>Standup recording</Text>
        <Text variant="caption">Ada, Deniz and Mert</Text>
      </div>
      <Progress value={38} aria-label="Position" />
      <div className="flex items-center gap-1">
        <IconButton label="Pause" size="md" variant="outline">
          <PauseIcon />
        </IconButton>
        <IconButton label="Next">
          <SkipForwardIcon />
        </IconButton>
        <span className="text-muted-foreground ms-auto text-xs tabular-nums">1:10 / 3:04</span>
      </div>
    </div>
  </FloatingWindowLayout>
)
export const FullscreenWorkspaceExample = () => (
  <FullscreenWorkspace
    toolbar={
      <>
        <IconButton label="Text">
          <TypeIcon />
        </IconButton>
        <IconButton label="Shape">
          <SquareIcon />
        </IconButton>
        <Button size="sm" variant="ghost">
          Exit
        </Button>
      </>
    }
  >
    <div className="grid h-full place-items-center">
      <div className="flex flex-col gap-6 text-sm sm:flex-row">
        {["Capture", "Review", "Publish"].map((s) => (
          <div key={s} className="bg-surface flex h-20 w-32 items-center justify-center rounded-md border">
            {s}
          </div>
        ))}
      </div>
    </div>
  </FullscreenWorkspace>
)
export const InspectorWorkspaceExample = () => (
  <InspectorWorkspace
    title="Atlas"
    secondary={
      <div className="h-full">
        <PanelHeader title="Button" />
        <PropertyGrid
          rows={[
            { id: "width", label: "Width", value: "128 px" },
            { id: "height", label: "Height", value: "32 px" },
            { id: "radius", label: "Radius", value: "6 px" },
            { id: "state", label: "State", value: "Default" },
          ]}
        />
      </div>
    }
  >
    <div className="bg-surface-recessed grid h-full place-items-center">
      <Button>Save changes</Button>
    </div>
  </InspectorWorkspace>
)
export function KnowledgeWorkspaceExample() {
  const [value, setValue] = React.useState("plan")
  return (
    <KnowledgeWorkspace
      title="Atlas"
      activity={{ items: activities, value: "files" }}
      primary={notes}
      secondary={outline}
      open={{ secondary: true }}
      tabs={{
        tabs: [
          { id: "plan", title: "Release plan" },
          { id: "interview", title: "Interview notes" },
        ],
        value,
        onValueChange: setValue,
      }}
    >
      {article}
    </KnowledgeWorkspace>
  )
}
export const MainExample = () => (
  <Main className="rounded-lg border p-4 text-sm">
    The page content. Assistive technology can jump straight to it.
  </Main>
)
export function MasterDetailLayoutExample() {
  const [value, setValue] = React.useState<string>()
  const messages = [
    {
      id: "plan",
      from: "Deniz",
      title: "Release plan",
      text: "Can we read the notes together on Wednesday?",
    },
    {
      id: "server",
      from: "Mert",
      title: "Sync server",
      text: "The slow queries are gone since this morning.",
    },
    { id: "logo", from: "Ada", title: "New logo files", text: "The vector files are in the shared folder." },
  ]
  const open = messages.find((m) => m.id === value) ?? messages[0]!
  return (
    <MasterDetailLayout
      className="h-full"
      listLabel="Messages"
      showDetail={value !== undefined}
      onBack={() => setValue(undefined)}
      list={
        <div className="flex flex-col gap-0.5 p-2">
          {messages.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-current={m === open || undefined}
              onClick={() => setValue(m.id)}
              className="hover:bg-surface-hover aria-[current]:bg-surface-selected focus-visible:ring-ring min-w-0 rounded-md px-2.5 py-2 text-start text-sm outline-none focus-visible:ring-2"
            >
              <span className="block font-medium">{m.title}</span>
              <span className="text-muted-foreground block truncate text-xs">
                {m.from}: {m.text}
              </span>
            </button>
          ))}
        </div>
      }
      detail={
        <article className="p-5 text-sm">
          <Text variant="heading" as="h2">
            {open.title}
          </Text>
          <Text variant="caption">{open.from}, today at 13:45</Text>
          <p className="mt-4">{open.text}</p>
        </article>
      }
    />
  )
}
export const MultiPanelWorkspaceExample = () => (
  <MultiPanelWorkspace
    title="Atlas"
    panes={[
      { id: "source", content: code },
      { id: "preview", content: article },
    ]}
  />
)
export const PageHeaderExample = () => (
  <PageHeader
    title="Projects"
    description="Everything shared with your team."
    actions={
      <>
        <Button size="sm" variant="outline">
          Import
        </Button>
        <Button size="sm">New project</Button>
      </>
    }
  />
)
export const ResponsivePanelsExample = () => (
  <ResponsivePanels
    panels={[
      { id: "runs", content: chart, wide: true },
      { id: "activity", content: feed, wide: true },
      { id: "plan", content: <Text>We ship on Thursday.</Text>, wide: true },
      { id: "risks", content: <Text>The sync server is slower than usual.</Text>, wide: true },
    ]}
  />
)
export function SettingsWindowLayoutExample() {
  const [page, setPage] = React.useState("general")
  return (
    <SettingsWindowLayout
      title="Settings"
      navigation={
        <SettingsNavigation
          value={page}
          onValueChange={setPage}
          pages={[
            { id: "general", title: ["General", "Genel"], icon: <SettingsIcon /> },
            { id: "alerts", title: ["Notifications", "Bildirimler"], icon: <BellIcon /> },
            { id: "members", title: ["Members", "Üyeler"], icon: <UsersIcon /> },
          ]}
        />
      }
    >
      <SettingsSection title="General" description="Applies to this device.">
        <SettingsRow label="Open at login">
          <Switch aria-label="Open at login" defaultChecked />
        </SettingsRow>
        <SettingsRow label="Check spelling" description="Uses the language of each note.">
          <Switch aria-label="Check spelling" defaultChecked />
        </SettingsRow>
        <SettingsRow label="Language">
          <Button size="sm" variant="outline">
            English
          </Button>
        </SettingsRow>
      </SettingsSection>
    </SettingsWindowLayout>
  )
}
export function SidebarApplicationLayoutExample() {
  const [value, setValue] = React.useState("home")
  return (
    <SidebarApplicationLayout
      sidebar={<ApplicationSidebar groups={groups} value={value} onNavigate={setValue} />}
      header={<span className="text-sm font-medium">Overview</span>}
    >
      <div className="grid gap-4 p-4">
        <StatisticsRow metrics={metrics} />
        {feed}
      </div>
    </SidebarApplicationLayout>
  )
}
export const SingleSidebarLayoutExample = () => (
  <SingleSidebarLayout title="Atlas" primary={notes}>
    {article}
  </SingleSidebarLayout>
)
export const SplitScreenLayoutExample = () => (
  <SplitScreenLayout
    aside={
      <div className="flex h-full flex-col justify-between p-8">
        <span className="flex items-center gap-2 font-medium">
          <KaiwenLogo aria-hidden className="h-5" />
          Atlas
        </span>
        <div className="grid gap-2">
          <Text variant="title" as="h2">
            Notes, recordings and agents in one place
          </Text>
          <Text variant="secondary">Works offline and syncs when you are back.</Text>
        </div>
      </div>
    }
  >
    <div className="grid gap-5">
      <Text variant="title" as="h1">
        Sign in
      </Text>
      <LoginForm onSubmit={() => {}} />
    </div>
  </SplitScreenLayout>
)
export function TabbedWorkspaceExample() {
  const [value, setValue] = React.useState("plan")
  return (
    <TabbedWorkspace
      title="Atlas"
      tabs={{
        tabs: [
          { id: "plan", title: "Release plan", icon: <FileTextIcon /> },
          { id: "theme", title: "theme.ts", icon: <FileCodeIcon /> },
        ],
        value,
        onValueChange: setValue,
      }}
    >
      {value === "plan" ? article : code}
    </TabbedWorkspace>
  )
}
export const TerminalWorkspaceExample = () => (
  <TerminalWorkspace
    title="Atlas"
    primary={explorer}
    statusBar={status}
    bottom={
      <pre className="p-3 font-mono text-xs leading-relaxed">{`$ pnpm test
 PASS  theme.test.ts (12 tests)
 PASS  app.test.tsx (31 tests)

Tests  43 passed (43)
Time   2.14 s`}</pre>
    }
  >
    {code}
  </TerminalWorkspace>
)
export function TopNavigationLayoutExample() {
  const [value, setValue] = React.useState("home")
  return (
    <TopNavigationLayout
      brand="Atlas"
      navigation={<TopNavigation items={groups[0]!.items} value={value} onNavigate={setValue} />}
      actions={<Button size="sm">New note</Button>}
    >
      <div className="mx-auto grid max-w-4xl gap-4 p-6">
        <StatisticsRow metrics={metrics} />
        {chart}
      </div>
    </TopNavigationLayout>
  )
}
export const TrayPopupLayoutExample = () => (
  <TrayPopupLayout
    className="mx-auto"
    header={
      <>
        <CheckIcon className="text-success size-4" />
        <span className="font-medium">Everything is synced</span>
      </>
    }
    footer={
      <>
        <Button size="sm" variant="ghost">
          Open Atlas
        </Button>
        <Button size="sm" variant="ghost" className="ms-auto">
          Pause
        </Button>
      </>
    }
  >
    <ul>
      {["Release plan", "Interview notes", "standup.wav"].map((f) => (
        <li key={f} className="flex items-center gap-2 px-2 py-1.5">
          <FileTextIcon className="text-muted-foreground size-4" />
          {f}
          <span className="text-muted-foreground ms-auto text-xs">Just now</span>
        </li>
      ))}
    </ul>
  </TrayPopupLayout>
)
export const WorkspaceShellExample = () => (
  <WorkspaceShell
    title={
      <span className="flex items-center gap-1">
        Atlas
        <IconButton label="Bold">
          <BoldIcon />
        </IconButton>
        <IconButton label="Italic">
          <ItalicIcon />
        </IconButton>
      </span>
    }
    activity={{ items: activities, value: "files" }}
    primary={notes}
    secondary={outline}
    open={{ secondary: true }}
    statusBar={status}
  >
    {article}
  </WorkspaceShell>
)
