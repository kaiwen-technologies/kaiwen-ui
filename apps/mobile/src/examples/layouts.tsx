import {
  AudioLevels,
  Button,
  ChatComposer,
  ChatList,
  FormField,
  Icon,
  IconButton,
  Input,
  ListItem,
  Progress,
  Separator,
  SettingsRow,
  Text,
  type AppHeaderProps,
} from "@kaiwen-ui/native"
import {
  AudioLayout,
  AuthenticationLayout,
  BottomTabLayout,
  ChatLayout,
  DrawerNavigationLayout,
  levels,
  MasterDetailLayout,
  SettingsLayout,
  StackNavigationLayout,
  StandardScreen,
  TabletAdaptiveLayout,
} from "@kaiwen-ui/native/templates"
import {
  BellIcon,
  FileTextIcon,
  FolderIcon,
  HomeIcon,
  LanguagesIcon,
  MicIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  SkipBackIcon,
  SkipForwardIcon,
  UserIcon,
} from "lucide-react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"

const tabs = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "notes", label: "Notes", icon: FileTextIcon, badge: 2 },
  { id: "record", label: "Record", icon: MicIcon },
  { id: "me", label: "Profile", icon: UserIcon },
]
const search = (
  <IconButton icon={SearchIcon} label="Search" onPress={() => {}} />
) satisfies AppHeaderProps["actions"]
const notes = [
  ["Release plan", "We ship on Thursday."],
  ["Interview notes", "The last release was easier to install."],
  ["Roadmap", "Three goals for this quarter."],
  ["Ideas", "A quieter notification sound."],
  ["Budget", "Numbers for April."],
]
const list = (
  <ScrollView className="flex-1">
    {notes.map(([title, text]) => (
      <ListItem key={title} title={title!} description={text} icon={FileTextIcon} onPress={() => {}} />
    ))}
  </ScrollView>
)

export const StandardScreenExample = () => (
  <StandardScreen title="Release plan" subtitle="Changed 5 minutes ago" actions={search}>
    <Text className="leading-6">
      We ship on Thursday. The notes go out in the morning, the build follows after the last check.
    </Text>
    <Separator />
    <Text className="text-lg font-semibold">Steps</Text>
    {["Freeze the branch on Wednesday", "Read the notes with Deniz", "Publish and watch the error rate"].map(
      (t, i) => (
        <Text key={t} className="leading-6">
          {i + 1}. {t}
        </Text>
      ),
    )}
    <Separator />
    <Text className="text-lg font-semibold">Progress</Text>
    <Progress value={62} aria-label="Progress" />
  </StandardScreen>
)
export const StackNavigationLayoutExample = () => (
  <StackNavigationLayout
    initial="list"
    screens={[
      {
        id: "list",
        title: "Projects",
        subtitle: "3 projects",
        actions: <IconButton icon={PlusIcon} label="New project" onPress={() => {}} />,
        render: (push) => (
          <>
            {["Atlas", "Beacon", "Cinder"].map((name) => (
              <ListItem
                key={name}
                title={name}
                description="Changed today"
                icon={FolderIcon}
                disclosure
                onPress={() => push("detail")}
              />
            ))}
          </>
        ),
      },
      { id: "detail", title: "Project", subtitle: "5 notes", render: () => list },
    ]}
  />
)
export function BottomTabLayoutExample() {
  const [tab, setTab] = React.useState("home")
  return (
    <BottomTabLayout items={tabs} value={tab} onValueChange={setTab}>
      <StandardScreen title={tabs.find((t) => t.id === tab)!.label} actions={search} scroll={false}>
        {list}
      </StandardScreen>
    </BottomTabLayout>
  )
}
export function DrawerNavigationLayoutExample() {
  const [page, setPage] = React.useState("home")
  return (
    <DrawerNavigationLayout
      title={tabs.find((t) => t.id === page)!.label}
      header={<Text className="px-4 pb-3 text-lg font-semibold">Atlas</Text>}
      items={tabs}
      value={page}
      onValueChange={setPage}
      actions={search}
    >
      {list}
    </DrawerNavigationLayout>
  )
}
export function SettingsLayoutExample() {
  const [on, setOn] = React.useState({ alerts: true, sync: false })
  return (
    <SettingsLayout
      title="Settings"
      groups={[
        {
          id: "account",
          title: "Account",
          children: (
            <ListItem
              title="Ada Aksoy"
              description="ada@example.com"
              icon={UserIcon}
              disclosure
              onPress={() => {}}
            />
          ),
        },
        {
          id: "general",
          title: "General",
          footer: "Applies to this device.",
          children: (
            <>
              <ListItem
                title="Language"
                description="English"
                icon={LanguagesIcon}
                disclosure
                onPress={() => {}}
              />
              <SettingsRow
                type="switch"
                title="Notifications"
                icon={BellIcon}
                value={on.alerts}
                onValueChange={(alerts) => setOn({ ...on, alerts })}
              />
              <SettingsRow
                type="switch"
                title="Sync over mobile data"
                icon={FolderIcon}
                value={on.sync}
                onValueChange={(sync) => setOn({ ...on, sync })}
              />
            </>
          ),
        },
      ]}
    />
  )
}
export function AuthenticationLayoutExample() {
  const [sent, setSent] = React.useState(false)
  return (
    <AuthenticationLayout
      title="Welcome back"
      description="Sign in to continue to your workspace."
      footer={
        <Text className="pt-2 text-center text-sm text-muted-foreground">
          New here? <Text className="text-sm font-medium underline">Create an account</Text>
        </Text>
      }
    >
      <FormField label="Email">
        <Input
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          placeholder="name@example.com"
        />
      </FormField>
      <FormField label="Password">
        <Input secureTextEntry autoComplete="current-password" />
      </FormField>
      <Button onPress={() => setSent(true)}>
        <Text>Sign in</Text>
      </Button>
      <View className="flex-row items-center gap-3">
        <Separator className="flex-1" />
        <Text className="text-xs text-muted-foreground">or</Text>
        <Separator className="flex-1" />
      </View>
      <Button variant="outline" onPress={() => setSent(true)}>
        <Text>Continue with single sign-on</Text>
      </Button>
      {sent && (
        <Text role="status" className="text-center text-sm text-muted-foreground">
          This is a preview, nothing was sent.
        </Text>
      )}
    </AuthenticationLayout>
  )
}
export function ChatLayoutExample() {
  const [text, setText] = React.useState("")
  const [sent, setSent] = React.useState<string[]>([])
  return (
    <ChatLayout
      title="Release plan"
      subtitle="Kai"
      composer={
        <ChatComposer
          value={text}
          onValueChange={setText}
          onSend={() => {
            setSent([...sent, text])
            setText("")
          }}
        />
      }
    >
      <ChatList
        messages={[
          { id: "1", role: "user", content: "Why did the build fail?" },
          {
            id: "2",
            role: "assistant",
            content: "A snapshot changed in the header test. The new height is 42 px.",
          },
          { id: "3", role: "user", content: "Is that on purpose?" },
          {
            id: "4",
            role: "assistant",
            content: "Yes, the header follows the density now. I can update it.",
          },
          ...sent.map((content, i) => ({ id: `s${i}`, role: "user" as const, content })),
        ]}
      />
    </ChatLayout>
  )
}
export function AudioLayoutExample() {
  const [playing, setPlaying] = React.useState(false)
  return (
    <AudioLayout
      title="Now playing"
      controls={
        <>
          <Progress value={38} aria-label="Position" />
          <View className="flex-row justify-between">
            <Text className="text-xs text-muted-foreground">1:10</Text>
            <Text className="text-xs text-muted-foreground">3:04</Text>
          </View>
          <View className="flex-row items-center justify-center gap-4">
            <IconButton icon={SkipBackIcon} label="Previous" onPress={() => {}} />
            <Button size="icon" aria-label={playing ? "Pause" : "Play"} onPress={() => setPlaying(!playing)}>
              <Icon as={playing ? PauseIcon : PlayIcon} className="size-5 text-primary-foreground" />
            </Button>
            <IconButton icon={SkipForwardIcon} label="Next" onPress={() => {}} />
          </View>
        </>
      }
    >
      <AudioLevels levels={levels} bars={40} className="h-28" />
      <View className="items-center gap-1 pt-4">
        <Text className="text-lg font-semibold">Standup recording</Text>
        <Text className="text-sm text-muted-foreground">Ada, Deniz and Mert</Text>
      </View>
    </AudioLayout>
  )
}
export function MasterDetailLayoutExample() {
  const [open, setOpen] = React.useState<number>()
  const [title, text] = notes[open ?? 0]!
  return (
    <MasterDetailLayout
      title="Notes"
      actions={search}
      detailTitle={title!}
      showDetail={open !== undefined}
      onBack={() => setOpen(undefined)}
      list={
        <>
          {notes.map(([name, line], i) => (
            <ListItem
              key={name}
              title={name!}
              description={line}
              icon={FileTextIcon}
              disclosure
              onPress={() => setOpen(i)}
            />
          ))}
        </>
      }
      detail={<Text className="p-4 leading-6">{text}</Text>}
    />
  )
}
export function TabletAdaptiveLayoutExample() {
  const [tab, setTab] = React.useState("home")
  return (
    <TabletAdaptiveLayout items={tabs} value={tab} onValueChange={setTab}>
      <StandardScreen title={tabs.find((t) => t.id === tab)!.label} actions={search} scroll={false}>
        {list}
      </StandardScreen>
    </TabletAdaptiveLayout>
  )
}
