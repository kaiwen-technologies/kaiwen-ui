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
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react"
import {
  Button,
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  Switch,
  IconButton,
} from "@kaiwen-ui/web"
import type { AgentNode } from "@kaiwen-ui/core"
import {
  createDemoTransport,
  AccountMenu,
  ActivityFeed,
  AgentActivityPanel,
  AgentConfigurationPanel,
  ApiKeyForm,
  ApplicationHeader,
  ApplicationSidebar,
  ArtifactPanel,
  AttachmentPreview,
  AudioFileList,
  AudioPlaybackPanel,
  AudioSettings,
  AuditLog,
  BreadcrumbNavigation,
  ChartPanel,
  ChatComposer,
  ChatHistory,
  ChatPanel,
  CodeSnippet,
  CollapsibleSidebar,
  ConnectionPanel,
  ConversationList,
  createDemoSpeechToText,
  demoTextToSpeech,
  DesktopToolbar,
  DeviceSelectionPanel,
  DiagnosticsPanel,
  DownloadQueue,
  EmptyStatePanel,
  ErrorRecoveryPanel,
  FileUploadForm,
  FilterForm,
  FilterToolbar,
  IconSidebar,
  LanguageSettings,
  LoginForm,
  ManagedItem,
  MetricGroup,
  MobileHeader,
  ModelConfigurationPanel,
  MultiLevelNavigation,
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
  ShortcutSettings,
  SidebarApplicationLayout,
  StatisticsRow,
  ThemeSettings,
  ToolExecutionPanel,
  TopNavigation,
  TranscriptionPanel,
  UpdatePanel,
  useChat,
  VoiceSelectionPanel,
  WaveformPanel,
  WorkspaceMenu,
  type AppNotification,
  type NavGroup,
  type PermissionState,
  type SettingValue,
} from "@kaiwen-ui/templates"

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
const transport = createDemoTransport((prompt) => `You wrote: ${prompt}`)

export const AccountMenuExample = () => (
  <AccountMenu account={{ id: "1", name: "Ada Aksoy", email: "ada@example.com" }} />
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
      { id: "2", actor: "Deniz", text: ["invited two people", "iki kişi davet etti"], at: now - 3_600_000 },
      { id: "3", actor: "Mert", text: ["closed 4 issues", "4 kayıt kapattı"], at: now - 9_000_000 },
      { id: "4", actor: "Ada", text: ["uploaded report.pdf", "report.pdf yükledi"], at: now - 90_000_000 },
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
export function ApplicationHeaderExample() {
  const [value, setValue] = React.useState("home")
  return (
    <ApplicationHeader
      className="bg-toolbar rounded-lg border px-3 py-1.5"
      brand={<strong>Atlas</strong>}
      actions={<Button size="sm">New note</Button>}
    >
      <TopNavigation items={groups[0]!.items} value={value} onNavigate={setValue} />
    </ApplicationHeader>
  )
}
export function ApplicationSidebarExample() {
  const [value, setValue] = React.useState("home")
  return (
    <SidebarApplicationLayout
      className="h-80 overflow-hidden rounded-lg border"
      sidebar={<ApplicationSidebar collapsible="none" groups={groups} value={value} onNavigate={setValue} />}
    >
      <PageHeader className="p-5" title="Atlas" description="Choose a page on the left." />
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
    description={["Last seven days", "Son yedi gün"]}
    index="day"
    data={[
      { day: "Mon", runs: 162 },
      { day: "Tue", runs: 201 },
      { day: "Wed", runs: 184 },
      { day: "Thu", runs: 246 },
      { day: "Fri", runs: 228 },
      { day: "Sat", runs: 121 },
      { day: "Sun", runs: 142 },
    ]}
    series={[{ key: "runs", label: ["Runs", "Çalıştırma"] }]}
    height={220}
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
    <SidebarProvider className="relative h-80 min-h-0 overflow-hidden rounded-lg border [&_[data-slot=sidebar-container]]:absolute [&_[data-slot=sidebar-container]]:h-full">
      <CollapsibleSidebar groups={groups} value={value} onNavigate={setValue} />
      <SidebarInset className="min-h-0">
        <header className="flex h-(--k-toolbar) items-center gap-2 border-b px-2 text-sm">
          <SidebarTrigger />
          Atlas
        </header>
        <p className="text-muted-foreground p-4 text-sm">The button folds the sidebar into icons.</p>
      </SidebarInset>
    </SidebarProvider>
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
  <div className="overflow-hidden rounded-lg border">
    <DesktopToolbar
      groups={[
        [
          { id: "bold", label: ["Bold", "Kalın"], icon: <BoldIcon />, onSelect: () => {} },
          { id: "italic", label: ["Italic", "İtalik"], icon: <ItalicIcon />, onSelect: () => {} },
          {
            id: "underline",
            label: ["Underline", "Altı çizili"],
            icon: <UnderlineIcon />,
            onSelect: () => {},
          },
        ],
        [
          { id: "copy", label: ["Copy", "Kopyala"], icon: <CopyIcon />, onSelect: () => {} },
          { id: "search", label: ["Search", "Ara"], icon: <SearchIcon />, onSelect: () => {} },
        ],
      ]}
    />
    <p className="p-4 text-sm">We ship on Thursday.</p>
  </div>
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
  const [value, setValue] = React.useState({ status: "open" } as Record<string, string>)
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
        {
          id: "owner",
          label: ["Owner", "Sahibi"],
          options: [
            { value: "ada", label: "Ada" },
            { value: "deniz", label: "Deniz" },
          ],
        },
      ]}
    />
  )
}
export function FilterToolbarExample() {
  const [query, setQuery] = React.useState("")
  const [value, setValue] = React.useState({} as Record<string, string>)
  return (
    <FilterToolbar
      query={query}
      onQueryChange={setQuery}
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
      actions={<Button>New project</Button>}
    />
  )
}
export function IconSidebarExample() {
  const [value, setValue] = React.useState("home")
  return (
    <div className="flex h-56 w-fit">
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
    metrics={[
      { id: "runs", label: ["Runs", "Çalıştırma"], value: "1,284", change: 0.12, upIsGood: true },
      { id: "errors", label: ["Errors", "Hata"], value: "12", change: -0.3, upIsGood: false },
      { id: "cost", label: ["Cost", "Maliyet"], value: "$18.20", change: 0.04, upIsGood: false },
    ]}
  />
)
export function MobileHeaderExample() {
  const [value, setValue] = React.useState("home")
  return (
    <div className="mx-auto h-72 max-w-sm overflow-hidden rounded-lg border">
      <MobileHeader
        title="Atlas"
        groups={groups}
        value={value}
        onNavigate={setValue}
        actions={
          <IconButton size="md" label="Search">
            <SearchIcon />
          </IconButton>
        }
      />
      <p className="text-muted-foreground p-4 text-sm">The button opens the navigation from the side.</p>
    </div>
  )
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
  const [value, setValue] = React.useState("general")
  return (
    <SidebarProvider className="h-80 min-h-0 overflow-hidden rounded-lg border">
      <Sidebar collapsible="none">
        <SidebarContent>
          <MultiLevelNavigation groups={groups} value={value} onNavigate={setValue} />
        </SidebarContent>
      </Sidebar>
      <PageHeader className="flex-1 p-5" title="Atlas" description="Branches open to show their pages." />
    </SidebarProvider>
  )
}
export function NotificationCenterExample() {
  const [value, setValue] = React.useState<AppNotification[]>([
    {
      id: "1",
      title: ["Build finished", "Derleme bitti"],
      body: ["All 128 tests passed.", "128 testin tamamı geçti."],
      at: now - 120_000,
    },
    {
      id: "2",
      title: ["Storage is almost full", "Depolama dolmak üzere"],
      body: ["48 of 50 GB used.", "50 GB'ın 48'i dolu."],
      at: now - 5_400_000,
      tone: "warning",
    },
    {
      id: "3",
      title: ["Deniz shared a note", "Deniz bir not paylaştı"],
      at: now - 90_000_000,
      read: true,
    },
  ])
  return <NotificationCenter now={now} items={value} onItemsChange={setValue} />
}
export function NotificationSettingsExample() {
  const [value, setValue] = React.useState<Record<string, boolean>>({
    "builds.email": true,
    "builds.push": true,
    "mentions.push": true,
  })
  return (
    <NotificationSettings
      value={value}
      onChange={(key, on) => setValue({ ...value, [key]: on })}
      channels={[
        { id: "email", label: ["Email", "E-posta"] },
        { id: "push", label: ["Push", "Anlık"] },
      ]}
      topics={[
        {
          id: "builds",
          label: ["Builds", "Derlemeler"],
          description: ["When a build fails or recovers", "Derleme bozulunca ya da düzelince"],
        },
        {
          id: "mentions",
          label: ["Mentions", "Bahsetmeler"],
          description: ["When someone writes your name", "Biri adınızı yazınca"],
        },
        { id: "digest", label: ["Weekly summary", "Haftalık özet"] },
      ]}
    />
  )
}
export const OtpFormExample = () => <OtpForm onSubmit={() => {}} />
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
  const [value, setValue] = React.useState<Record<string, PermissionState>>({ files: "ask", mic: "granted" })
  return (
    <PermissionSettings
      onChange={(id, state) => setValue({ ...value, [id]: state })}
      permissions={[
        {
          id: "files",
          label: ["Files", "Dosyalar"],
          description: ["Read files in this folder", "Bu klasördeki dosyaları okur"],
          state: value.files!,
        },
        {
          id: "mic",
          label: ["Microphone", "Mikrofon"],
          description: ["Only while you dictate", "Yalnızca dikte ederken"],
          state: value.mic!,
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
      {
        id: "2",
        title: "Interview notes",
        excerpt: "The last release was easier to install.",
        path: "Research",
      },
      { id: "3", title: "release.yml", excerpt: "name: release", path: "Atlas / workflows" },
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
    fields={[
      { name: "name", label: ["Workspace name", "Çalışma alanı adı"], required: true },
      { name: "proxy", label: ["Proxy", "Vekil sunucu"], type: "url" },
    ]}
  />
)
export const SettingsGroupExample = () => (
  <SettingsGroup title="Editor">
    <SettingsRow label="Font size" description="Applies to all files.">
      <Button size="sm" variant="outline">
        14 px
      </Button>
    </SettingsRow>
    <SettingsRow label="Wrap long lines">
      <Switch aria-label="Wrap long lines" defaultChecked />
    </SettingsRow>
    <SettingsRow label="Show line numbers">
      <Switch aria-label="Show line numbers" />
    </SettingsRow>
  </SettingsGroup>
)
export function SettingsListExample() {
  const [value, setValue] = React.useState<Record<string, SettingValue>>({ spell: true, density: "compact" })
  return (
    <SettingsList
      values={value}
      onChange={(id, v) => setValue({ ...value, [id]: v })}
      settings={[
        { id: "spell", label: ["Check spelling", "Yazım denetimi"], type: "switch", value: true },
        {
          id: "density",
          label: ["Density", "Yoğunluk"],
          type: "segments",
          value: "compact",
          options: [
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Comfortable" },
          ],
        },
      ]}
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
    <SettingsRow label="Open at login">
      <Switch aria-label="Open at login" defaultChecked />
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
      { id: "errors", label: ["Errors", "Hata"], value: "12", change: -0.3, upIsGood: false },
      { id: "time", label: ["Median time", "Ortanca süre"], value: "42 s", change: -0.08, upIsGood: false },
      { id: "cost", label: ["Cost", "Maliyet"], value: "$18.20" },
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
