import * as React from "react"
import {
  BoldIcon,
  CopyIcon,
  FileTextIcon,
  FolderIcon,
  HomeIcon,
  InboxIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react"
import { Button } from "@kaiwen/ui"
import type { AgentNode } from "@kaiwen/ui-core"
import {
  createDemoTransport,
  AccountMenu,
  ActivityBarLayout,
  ActivityFeed,
  AgentActivityPanel,
  AgentConfigurationPanel,
  ApiKeyForm,
  ApplicationHeader,
  ApplicationShell,
  ApplicationSidebar,
  ArtifactPanel,
  AttachmentPreview,
  AudioFileList,
  AudioPlaybackPanel,
  AudioSettings,
  AuditLog,
  AuthenticationLayout,
  BreadcrumbNavigation,
  CenteredFormLayout,
  ChartPanel,
  ChatComposer,
  ChatHistory,
  ChatPanel,
  CodeSnippet,
  CollapsibleSidebar,
  CompactUtilityWindow,
  ConnectionPanel,
  ConversationList,
  createDemoSpeechToText,
  DashboardLayout,
  demoTextToSpeech,
  DesktopAppShell,
  DesktopToolbar,
  DeviceSelectionPanel,
  DiagnosticsPanel,
  DocumentationLayout,
  DownloadQueue,
  DualSidebarLayout,
  EditorWorkspace,
  Embedded,
  EmptyStatePanel,
  ErrorRecoveryPanel,
  FileUploadForm,
  FilterForm,
  FilterToolbar,
  FloatingWindowLayout,
  FullscreenWorkspace,
  IconSidebar,
  InspectorWorkspace,
  KnowledgeWorkspace,
  LanguageSettings,
  LoginForm,
  Main,
  ManagedItem,
  MasterDetailLayout,
  MetricGroup,
  MobileHeader,
  ModelConfigurationPanel,
  MultiLevelNavigation,
  MultiPanelWorkspace,
  NotificationCenter,
  NotificationSettings,
  OtpForm,
  PageHeader,
  PasswordForm,
  PasswordInput,
  PermissionPrompt,
  PermissionSettings,
  ProfileForm,
  PromptEditor,
  RecordingPanel,
  RegistrationForm,
  ResponsivePanels,
  SchemaForm,
  SearchForm,
  SearchResults,
  SettingControl,
  SettingsForm,
  SettingsGroup,
  SettingsList,
  SettingsNavigation,
  SettingsRow,
  SettingsSearch,
  SettingsSection,
  SettingsWindowLayout,
  ShortcutSettings,
  SidebarApplicationLayout,
  SingleSidebarLayout,
  SplitScreenLayout,
  StatisticsRow,
  TabbedWorkspace,
  TerminalWorkspace,
  ThemeSettings,
  ToolExecutionPanel,
  TopNavigation,
  TopNavigationLayout,
  TranscriptionPanel,
  TrayPopupLayout,
  UpdatePanel,
  useChat,
  VoiceSelectionPanel,
  WaveformPanel,
  WorkspaceMenu,
  WorkspaceShell,
  type AppNotification,
  type NavGroup,
  type PermissionState,
  type SettingValue,
} from "@kaiwen/ui-templates"

const now = Date.UTC(2026, 2, 12, 13, 45)
const levels = Array.from({ length: 96 }, (_, i) =>
  Math.abs(Math.sin(i * 0.37) * 0.6 + Math.sin(i * 1.13) * 0.35),
)
const agents: AgentNode[] = [
  {
    id: "lead",
    name: "Lead",
    status: "running",
    children: [{ id: "tests", name: "Test writer", status: "success" }],
  },
]
const groups: NavGroup[] = [
  {
    id: "main",
    items: [
      { id: "home", label: ["Home", "Ana sayfa"], icon: <HomeIcon /> },
      { id: "files", label: ["Files", "Dosyalar"], icon: <FolderIcon />, badge: 4 },
      {
        id: "settings",
        label: ["Settings", "Ayarlar"],
        icon: <SettingsIcon />,
        children: [
          { id: "general", label: ["General", "Genel"] },
          { id: "members", label: ["Members", "Üyeler"] },
        ],
      },
    ],
  },
]
const activities = [
  { id: "files", label: "Files", icon: <FolderIcon /> },
  { id: "search", label: "Search", icon: <SearchIcon /> },
]
const tabs = {
  tabs: [
    { id: "a", title: "roadmap.md" },
    { id: "b", title: "notes.md" },
  ],
  value: "a",
  onValueChange: () => {},
}
const transport = createDemoTransport((prompt) => `You wrote: ${prompt}`)

export const AccountMenuExample = () => (
  <div className="w-56">
    <AccountMenu account={{ id: "1", name: "Ada Aksoy", email: "ada@example.com" }} />
  </div>
)
export const ActivityFeedExample = () => (
  <ActivityFeed
    now={now}
    items={[
      {
        id: "1",
        actor: "Ada",
        text: ["changed the roadmap", "yol haritasını değiştirdi"],
        at: now - 300_000,
      },
    ]}
  />
)
export const AgentActivityPanelExample = () => (
  <AgentActivityPanel
    agents={agents}
    plan={[
      { id: "1", title: "Read tests", status: "success" },
      { id: "2", title: "Fix the header", status: "running" },
    ]}
    events={[{ id: "1", title: "Read 4 files", status: "success" }]}
  />
)
export function AgentConfigurationPanelExample() {
  const [value, setValue] = React.useState({
    name: "Reviewer",
    instructions: "Review changes for risk.",
    tools: ["read"],
    approval: true,
  })
  return (
    <AgentConfigurationPanel
      value={value}
      onValueChange={setValue}
      tools={[
        { id: "read", label: ["Read files", "Dosya oku"] },
        { id: "run", label: ["Run commands", "Komut çalıştır"] },
      ]}
    />
  )
}
export const ApiKeyFormExample = () => (
  <ApiKeyForm providers={[{ value: "local", label: "Local" }]} onSubmit={() => {}} />
)
export const ApplicationHeaderExample = () => (
  <ApplicationHeader brand={<strong>Atlas</strong>} actions={<Button size="sm">New note</Button>} />
)
export function ApplicationSidebarExample() {
  const [value, setValue] = React.useState("home")
  return (
    <SidebarApplicationLayout
      className="h-72 min-h-0"
      sidebar={<ApplicationSidebar collapsible="none" groups={groups} value={value} onNavigate={setValue} />}
    >
      <p className="p-4 text-sm">{value}</p>
    </SidebarApplicationLayout>
  )
}
export const ArtifactPanelExample = () => (
  <ArtifactPanel title="summary.md" kind="Markdown">
    <p className="p-3 text-sm">Three risks were found.</p>
  </ArtifactPanel>
)
export const AttachmentPreviewExample = () => (
  <AttachmentPreview name="report.pdf" detail="2.4 MB" onRemove={() => {}} />
)
export function AudioFileListExample() {
  const [value, setValue] = React.useState("1")
  return (
    <AudioFileList
      value={value}
      onSelect={setValue}
      files={[
        { id: "1", name: "standup.wav", duration: 184, bytes: 2_900_000, at: now },
        { id: "2", name: "interview.wav", duration: 1840, bytes: 29_000_000, at: now },
      ]}
    />
  )
}
export const AudioPlaybackPanelExample = () => (
  <AudioPlaybackPanel track={{ id: "1", title: "Standup", duration: 184, levels }} />
)
export function AudioSettingsExample() {
  const [value, setValue] = React.useState({ input: "", output: "" })
  return (
    <AudioSettings
      input={value.input}
      output={value.output}
      onInputChange={(input) => setValue({ ...value, input })}
      onOutputChange={(output) => setValue({ ...value, output })}
    />
  )
}
export const AuditLogExample = () => (
  <AuditLog
    entries={[
      { id: "1", at: now, actor: "Ada", action: "role.update", target: "Deniz", result: "ok" },
      { id: "2", at: now, actor: "Mert", action: "key.read", target: "Production", result: "denied" },
    ]}
  />
)
export const BreadcrumbNavigationExample = () => (
  <BreadcrumbNavigation
    onNavigate={() => {}}
    items={[
      { id: "a", label: "Projects" },
      { id: "b", label: "Atlas" },
      { id: "c", label: "Docs" },
      { id: "d", label: "Roadmap" },
    ]}
  />
)
export const ChartPanelExample = () => (
  <ChartPanel
    title={["Runs", "Çalıştırma"]}
    index="day"
    data={[
      { day: "Mon", runs: 18 },
      { day: "Tue", runs: 31 },
      { day: "Wed", runs: 24 },
    ]}
    series={[{ key: "runs", label: ["Runs", "Çalıştırma"] }]}
    height={180}
  />
)
export const ChatComposerExample = () => <ChatComposer onSubmit={() => {}} onAttach={() => {}} />
export function ChatHistoryExample() {
  const [value, setValue] = React.useState("1")
  return (
    <ChatHistory
      now={now}
      value={value}
      onValueChange={setValue}
      items={[
        { id: "1", title: "Release plan", at: now },
        { id: "2", title: "Interview notes", at: now - 2 * 864e5 },
      ]}
    />
  )
}
export function ChatPanelExample() {
  return <ChatPanel className="h-96" chat={useChat(transport)} />
}
export const CodeSnippetExample = () => (
  <CodeSnippet label="theme.ts" code={`export const density = "compact"`} />
)
export function CollapsibleSidebarExample() {
  const [value, setValue] = React.useState("home")
  return (
    <SidebarApplicationLayout
      className="h-72 min-h-0"
      sidebar={<CollapsibleSidebar groups={groups} value={value} onNavigate={setValue} />}
    >
      <p className="p-4 text-sm">{value}</p>
    </SidebarApplicationLayout>
  )
}
export const ConnectionPanelExample = () => (
  <ConnectionPanel
    onReconnect={() => {}}
    endpoints={[
      { id: "1", name: "Sync server", detail: "eu-central", state: "online" },
      { id: "2", name: "Local model", state: "offline" },
    ]}
  />
)
export function ConversationListExample() {
  const [value, setValue] = React.useState("1")
  return (
    <ConversationList
      now={now}
      value={value}
      onValueChange={setValue}
      onCreate={() => {}}
      items={[
        { id: "1", title: "Release plan", at: now, pinned: true },
        { id: "2", title: "Interview notes", at: now },
      ]}
    />
  )
}
export const DesktopToolbarExample = () => (
  <DesktopToolbar
    groups={[
      [{ id: "bold", label: ["Bold", "Kalın"], icon: <BoldIcon />, onSelect: () => {} }],
      [{ id: "copy", label: ["Copy", "Kopyala"], icon: <CopyIcon />, onSelect: () => {} }],
    ]}
  />
)
export function DeviceSelectionPanelExample() {
  const [value, setValue] = React.useState({ input: "", output: "" })
  return (
    <DeviceSelectionPanel
      input={value.input}
      output={value.output}
      onInputChange={(input) => setValue({ ...value, input })}
      onOutputChange={(output) => setValue({ ...value, output })}
    />
  )
}
export const DiagnosticsPanelExample = () => (
  <DiagnosticsPanel
    checks={[
      { id: "storage", label: ["Local storage", "Yerel depolama"], run: async () => ({ ok: true }) },
      {
        id: "sync",
        label: ["Sync server", "Eşitleme sunucusu"],
        run: async () => ({ ok: false, detail: ["No answer in 5 seconds", "5 saniyede yanıt yok"] }),
      },
    ]}
  />
)
export const DownloadQueueExample = () => (
  <DownloadQueue
    onAction={() => {}}
    transfers={[
      { id: "1", name: "model.bin", bytes: 4e9, received: 1.4e9, state: "active" },
      { id: "2", name: "voices.zip", bytes: 3e8, received: 0, state: "queued" },
    ]}
  />
)
export const EmptyStatePanelExample = () => (
  <EmptyStatePanel
    icon={<InboxIcon />}
    title={["No notes yet", "Henüz not yok"]}
    description={["Notes you create appear here.", "Oluşturduğunuz notlar burada görünür."]}
    action={{ label: ["New note", "Yeni not"], onSelect: () => {} }}
  />
)
export const ErrorRecoveryPanelExample = () => (
  <ErrorRecoveryPanel
    title={["The file could not be opened", "Dosya açılamadı"]}
    description={["It was moved or deleted.", "Taşınmış ya da silinmiş."]}
    details="ENOENT: roadmap.md"
    onRetry={() => {}}
  />
)
export const FileUploadFormExample = () => (
  <FileUploadForm accept="image/*" maxBytes={5e6} multiple onFiles={() => {}} />
)
export function FilterFormExample() {
  const [value, setValue] = React.useState({} as Record<string, string>)
  return (
    <FilterForm
      value={value}
      onValueChange={setValue}
      filters={[
        {
          id: "status",
          label: ["Status", "Durum"],
          options: [
            { value: "open", label: "Open" },
            { value: "done", label: "Done" },
          ],
        },
      ]}
    />
  )
}
export function FilterToolbarExample() {
  const [value, setValue] = React.useState({} as Record<string, string>)
  return (
    <FilterToolbar
      query=""
      onQueryChange={() => {}}
      value={value}
      onValueChange={setValue}
      filters={[{ id: "status", label: ["Status", "Durum"], options: [{ value: "open", label: "Open" }] }]}
      actions={<Button size="sm">New</Button>}
    />
  )
}
export function IconSidebarExample() {
  const [value, setValue] = React.useState("home")
  return (
    <div className="flex h-56">
      <IconSidebar items={groups[0]!.items} value={value} onNavigate={setValue} />
    </div>
  )
}
export const LanguageSettingsExample = () => <LanguageSettings />
export const LoginFormExample = () => (
  <div className="w-full max-w-72">
    <LoginForm
      onSubmit={(v) =>
        v.password === "wrong" ? { error: ["Wrong password.", "Parola yanlış."] } : undefined
      }
    />
  </div>
)
export const ManagedItemExample = () => (
  <ManagedItem icon={<FileTextIcon />} title="Theme pack" description="Adds four themes." badge="1.2.0">
    <Button size="sm" variant="outline">
      Remove
    </Button>
  </ManagedItem>
)
export const MetricGroupExample = () => (
  <MetricGroup
    title={["This week", "Bu hafta"]}
    metrics={[{ id: "runs", label: ["Runs", "Çalıştırma"], value: "1,284", change: 0.12, upIsGood: true }]}
  />
)
export function MobileHeaderExample() {
  const [value, setValue] = React.useState("home")
  return <MobileHeader title="Atlas" groups={groups} value={value} onNavigate={setValue} />
}
export function ModelConfigurationPanelExample() {
  const [value, setValue] = React.useState({
    model: "small",
    temperature: 0.4,
    maxTokens: 2048,
    stream: true,
  })
  return (
    <ModelConfigurationPanel
      value={value}
      onValueChange={setValue}
      models={[
        { id: "small", name: "Small" },
        { id: "large", name: "Large" },
      ]}
    />
  )
}
export function MultiLevelNavigationExample() {
  const [value, setValue] = React.useState("home")
  return (
    <SidebarApplicationLayout
      className="h-72 min-h-0"
      sidebar={
        <div className="w-56">
          <MultiLevelNavigation groups={groups} value={value} onNavigate={setValue} />
        </div>
      }
    >
      <p className="p-4 text-sm">{value}</p>
    </SidebarApplicationLayout>
  )
}
export function NotificationCenterExample() {
  const [value, setValue] = React.useState([
    { id: "1", title: ["Build finished", "Derleme bitti"], at: now },
  ] as AppNotification[])
  return <NotificationCenter now={now} items={value} onItemsChange={setValue} />
}
export function NotificationSettingsExample() {
  const [value, setValue] = React.useState({ "builds.email": true } as Record<string, boolean>)
  return (
    <NotificationSettings
      value={value}
      onChange={(key, on) => setValue({ ...value, [key]: on })}
      channels={[
        { id: "email", label: ["Email", "E-posta"] },
        { id: "push", label: ["Push", "Anlık"] },
      ]}
      topics={[{ id: "builds", label: ["Builds", "Derlemeler"] }]}
    />
  )
}
export const OtpFormExample = () => <OtpForm onSubmit={() => {}} />
export const PageHeaderExample = () => (
  <PageHeader
    title="Projects"
    description="Everything shared with your team."
    actions={<Button size="sm">New project</Button>}
  />
)
export const PasswordFormExample = () => (
  <div className="w-full max-w-72">
    <PasswordForm onSubmit={() => {}} />
  </div>
)
export const PasswordInputExample = () => <PasswordInput aria-label="Password" className="max-w-64" />
export const PermissionPromptExample = () => (
  <PermissionPrompt
    title={["Use your microphone?", "Mikrofon kullanılsın mı?"]}
    reason={["Needed while you dictate.", "Dikte ederken gerekir."]}
    onAllow={() => {}}
    onDeny={() => {}}
  />
)
export function PermissionSettingsExample() {
  const [value, setValue] = React.useState("ask" as PermissionState)
  return (
    <PermissionSettings
      onChange={(_, state) => setValue(state)}
      permissions={[
        {
          id: "files",
          label: ["Files", "Dosyalar"],
          description: ["Read files in this folder", "Bu klasördeki dosyaları okur"],
          state: value,
        },
      ]}
    />
  )
}
export const ProfileFormExample = () => (
  <div className="w-full max-w-96">
    <ProfileForm values={{ name: "Ada Aksoy" }} onSubmit={() => {}} />
  </div>
)
export function PromptEditorExample() {
  const [value, setValue] = React.useState("Summarize {{document}} in three points.")
  return <PromptEditor value={value} onValueChange={setValue} onRun={() => {}} />
}
export const RecordingPanelExample = () => <RecordingPanel />
export const RegistrationFormExample = () => (
  <div className="w-full max-w-72">
    <RegistrationForm onSubmit={() => {}} />
  </div>
)
export const SchemaFormExample = () => (
  <SchemaForm
    submitLabel={["Create", "Oluştur"]}
    onSubmit={() => {}}
    fields={[
      { name: "name", label: ["Name", "Ad"], required: true },
      { name: "private", label: ["Private", "Özel"], type: "switch" },
    ]}
  />
)
export function SearchFormExample() {
  const [value, setValue] = React.useState("")
  return <SearchForm className="max-w-72" value={value} onValueChange={setValue} />
}
export const SearchResultsExample = () => (
  <SearchResults
    query="release"
    onOpen={() => {}}
    hits={[
      { id: "1", title: "Release checklist", excerpt: "Check the release notes with Ada.", path: "Notes" },
    ]}
  />
)
export function SettingControlExample() {
  const [value, setValue] = React.useState("compact" as SettingValue)
  return (
    <SettingControl
      id="density"
      value={value}
      onValueChange={setValue}
      spec={{
        id: "density",
        label: ["Density", "Yoğunluk"],
        type: "segments",
        value: "compact",
        options: [
          { value: "compact", label: "Compact" },
          { value: "comfortable", label: "Comfortable" },
        ],
      }}
    />
  )
}
export const SettingsFormExample = () => (
  <SettingsForm
    onSubmit={() => {}}
    fields={[{ name: "proxy", label: ["Proxy", "Vekil sunucu"], type: "url" }]}
  />
)
export const SettingsGroupExample = () => (
  <SettingsGroup title="Editor">
    <SettingsRow label="Font size" description="Applies to all files.">
      <Button size="sm" variant="outline">
        14 px
      </Button>
    </SettingsRow>
  </SettingsGroup>
)
export function SettingsListExample() {
  const [value, setValue] = React.useState({ spell: true } as Record<string, SettingValue>)
  return (
    <SettingsList
      values={value}
      onChange={(id, v) => setValue({ ...value, [id]: v })}
      settings={[{ id: "spell", label: ["Check spelling", "Yazım denetimi"], type: "switch", value: true }]}
    />
  )
}
export function SettingsNavigationExample() {
  const [value, setValue] = React.useState("general")
  return (
    <div className="w-56">
      <SettingsNavigation
        value={value}
        onValueChange={setValue}
        pages={[
          { id: "general", title: ["General", "Genel"], icon: <SettingsIcon /> },
          { id: "account", title: ["Account", "Hesap"], icon: <UserIcon /> },
        ]}
      />
    </div>
  )
}
export const SettingsRowExample = () => (
  <SettingsRow label="Automatic updates" description="Installs when you quit.">
    <Button size="sm" variant="outline">
      Check now
    </Button>
  </SettingsRow>
)
export function SettingsSearchExample() {
  const [value, setValue] = React.useState("")
  return <SettingsSearch query={value} onQueryChange={setValue} />
}
export const SettingsSectionExample = () => (
  <SettingsSection title="General" description="Applies to this device.">
    <SettingsRow label="Language">
      <Button size="sm" variant="outline">
        English
      </Button>
    </SettingsRow>
  </SettingsSection>
)
export function ShortcutSettingsExample() {
  const [value, setValue] = React.useState("mod+k")
  return (
    <ShortcutSettings
      shortcuts={[
        { id: "palette", label: ["Open palette", "Paleti aç"], keys: value },
        { id: "new", label: ["New note", "Yeni not"], keys: "mod+n" },
      ]}
      onChange={(_, keys) => setValue(keys)}
    />
  )
}
export const StatisticsRowExample = () => (
  <StatisticsRow
    metrics={[
      { id: "runs", label: ["Runs", "Çalıştırma"], value: "1,284", change: 0.12, upIsGood: true },
      { id: "errors", label: ["Errors", "Hata"], value: "12", change: -0.3 },
    ]}
  />
)
export const ThemeSettingsExample = () => <ThemeSettings />
export const ToolExecutionPanelExample = () => (
  <ToolExecutionPanel
    calls={[
      { id: "1", name: "read_file", status: "success", input: { path: "src/index.ts" }, output: "24 lines" },
    ]}
  />
)
export function TopNavigationExample() {
  const [value, setValue] = React.useState("home")
  return <TopNavigation items={groups[0]!.items} value={value} onNavigate={setValue} />
}
export const TranscriptionPanelExample = () => (
  <TranscriptionPanel adapter={createDemoSpeechToText(["We ship on Thursday."])} />
)
export const UpdatePanelExample = () => (
  <UpdatePanel
    update={{
      version: "2.1.0",
      current: "2.0.4",
      bytes: 8.4e7,
      notes: [["Faster search", "Daha hızlı arama"]],
    }}
    download={async (progress) => progress(1)}
    onRestart={() => {}}
  />
)
export function VoiceSelectionPanelExample() {
  const [value, setValue] = React.useState("mira")
  return (
    <VoiceSelectionPanel
      value={value}
      onValueChange={setValue}
      adapter={demoTextToSpeech}
      sample={["Hello, this is my voice.", "Merhaba, bu benim sesim."]}
      voices={[
        { id: "mira", name: "Mira" },
        { id: "arlo", name: "Arlo" },
      ]}
    />
  )
}
export const WaveformPanelExample = () => <WaveformPanel levels={levels} progress={0.4} />
export function WorkspaceMenuExample() {
  const [value, setValue] = React.useState("atlas")
  return (
    <div className="w-56">
      <WorkspaceMenu
        label="Workspace"
        value={value}
        onValueChange={setValue}
        options={[
          { id: "atlas", name: "Atlas" },
          { id: "beacon", name: "Beacon" },
        ]}
      />
    </div>
  )
}
export const WorkspaceShellExample = () => (
  <WorkspaceShell title="Atlas" primary={<p className="p-3 text-sm">Files</p>} open={{ primary: true }}>
    <p className="p-4 text-sm">Document</p>
  </WorkspaceShell>
)
export function ActivityBarLayoutExample() {
  const [value, setValue] = React.useState("files")
  return (
    <ActivityBarLayout
      title="Atlas"
      activity={{ items: activities, value, onValueChange: setValue }}
      primary={<p className="p-3 text-sm">{value}</p>}
    >
      <p className="p-4 text-sm">Document</p>
    </ActivityBarLayout>
  )
}
export const ApplicationShellExample = () => (
  <ApplicationShell header={<ApplicationHeader brand="Atlas" />}>
    <p className="p-4 text-sm">Page</p>
  </ApplicationShell>
)
export const AuthenticationLayoutExample = () => (
  <AuthenticationLayout brand="Atlas">
    <LoginForm onSubmit={() => {}} />
  </AuthenticationLayout>
)
export const CenteredFormLayoutExample = () => (
  <CenteredFormLayout>
    <OtpForm onSubmit={() => {}} />
  </CenteredFormLayout>
)
export const CompactUtilityWindowExample = () => (
  <CompactUtilityWindow title="Quick note" footer={<Button size="sm">Save</Button>}>
    <p className="p-3 text-sm">Write something down.</p>
  </CompactUtilityWindow>
)
export const DashboardLayoutExample = () => (
  <DashboardLayout title="Overview" description="Last 7 days">
    <StatisticsRow metrics={[{ id: "runs", label: ["Runs", "Çalıştırma"], value: "1,284" }]} />
  </DashboardLayout>
)
export const DesktopAppShellExample = () => (
  <DesktopAppShell title="Atlas">
    <p className="p-4 text-sm">Document</p>
  </DesktopAppShell>
)
export const DocumentationLayoutExample = () => (
  <DocumentationLayout
    header={<ApplicationHeader brand="Docs" />}
    navigation={<p className="p-3 text-sm">Pages</p>}
    toc={<p className="p-3 text-sm">On this page</p>}
  >
    <p className="text-sm">Article</p>
  </DocumentationLayout>
)
export const DualSidebarLayoutExample = () => (
  <DualSidebarLayout
    title="Atlas"
    primary={<p className="p-3 text-sm">Files</p>}
    secondary={<p className="p-3 text-sm">Outline</p>}
  >
    <p className="p-4 text-sm">Document</p>
  </DualSidebarLayout>
)
export const EditorWorkspaceExample = () => (
  <EditorWorkspace title="Atlas" primary={<p className="p-3 text-sm">Files</p>} tabs={tabs}>
    <p className="p-4 font-mono text-xs">export default 1</p>
  </EditorWorkspace>
)
export const EmbeddedExample = () => (
  <Embedded>
    <Main className="p-4 text-sm">Rendered as a plain element inside another page.</Main>
  </Embedded>
)
export const FloatingWindowLayoutExample = () => (
  <FloatingWindowLayout title="Now playing">
    <p className="p-3 text-sm">Standup recording</p>
  </FloatingWindowLayout>
)
export const FullscreenWorkspaceExample = () => (
  <FullscreenWorkspace
    toolbar={
      <Button size="sm" variant="ghost">
        Exit
      </Button>
    }
  >
    <p className="p-4 text-sm">Canvas</p>
  </FullscreenWorkspace>
)
export const InspectorWorkspaceExample = () => (
  <InspectorWorkspace title="Atlas" secondary={<p className="p-3 text-sm">Properties</p>}>
    <p className="p-4 text-sm">Canvas</p>
  </InspectorWorkspace>
)
export const KnowledgeWorkspaceExample = () => (
  <KnowledgeWorkspace
    title="Atlas"
    activity={{ items: activities, value: "files" }}
    primary={<p className="p-3 text-sm">Notes</p>}
    tabs={tabs}
  >
    <p className="p-4 text-sm">Note</p>
  </KnowledgeWorkspace>
)
export const MainExample = () => <Main className="p-4 text-sm">Page content</Main>
export function MasterDetailLayoutExample() {
  const [value, setValue] = React.useState(false)
  return (
    <MasterDetailLayout
      className="h-64"
      listLabel="Messages"
      showDetail={value}
      onBack={() => setValue(false)}
      list={
        <Button variant="ghost" onClick={() => setValue(true)}>
          Release plan
        </Button>
      }
      detail={<p className="p-4 text-sm">Message</p>}
    />
  )
}
export const MultiPanelWorkspaceExample = () => (
  <MultiPanelWorkspace
    title="Atlas"
    panes={[
      { id: "a", content: <p className="p-4 text-sm">Source</p> },
      { id: "b", content: <p className="p-4 text-sm">Preview</p> },
    ]}
  />
)
export const ResponsivePanelsExample = () => (
  <ResponsivePanels
    panels={[
      { id: "a", content: <p className="p-4 text-sm">Runs</p>, wide: true },
      { id: "b", content: <p className="p-4 text-sm">Errors</p> },
    ]}
  />
)
export const SettingsWindowLayoutExample = () => (
  <SettingsWindowLayout title="Settings" navigation={<p className="p-3 text-sm">General</p>}>
    <p className="p-4 text-sm">Options</p>
  </SettingsWindowLayout>
)
export function SidebarApplicationLayoutExample() {
  const [value, setValue] = React.useState("home")
  return (
    <SidebarApplicationLayout
      className="h-72 min-h-0"
      sidebar={<ApplicationSidebar groups={groups} value={value} onNavigate={setValue} />}
    >
      <p className="p-4 text-sm">{value}</p>
    </SidebarApplicationLayout>
  )
}
export const SingleSidebarLayoutExample = () => (
  <SingleSidebarLayout title="Atlas" primary={<p className="p-3 text-sm">Files</p>}>
    <p className="p-4 text-sm">Document</p>
  </SingleSidebarLayout>
)
export const SplitScreenLayoutExample = () => (
  <SplitScreenLayout aside={<p className="p-6 text-sm">Work without waiting.</p>}>
    <LoginForm onSubmit={() => {}} />
  </SplitScreenLayout>
)
export const TabbedWorkspaceExample = () => (
  <TabbedWorkspace title="Atlas" tabs={tabs}>
    <p className="p-4 text-sm">Document</p>
  </TabbedWorkspace>
)
export const TerminalWorkspaceExample = () => (
  <TerminalWorkspace title="Atlas" bottom={<p className="p-3 font-mono text-xs">$ pnpm test</p>}>
    <p className="p-4 text-sm">Editor</p>
  </TerminalWorkspace>
)
export function TopNavigationLayoutExample() {
  const [value, setValue] = React.useState("home")
  return (
    <TopNavigationLayout
      brand="Atlas"
      navigation={<TopNavigation items={groups[0]!.items} value={value} onNavigate={setValue} />}
    >
      <p className="p-4 text-sm">{value}</p>
    </TopNavigationLayout>
  )
}
export const TrayPopupLayoutExample = () => (
  <TrayPopupLayout
    header="Sync"
    footer={
      <Button size="sm" variant="ghost">
        Open app
      </Button>
    }
  >
    <p className="p-3 text-sm">Up to date</p>
  </TrayPopupLayout>
)
