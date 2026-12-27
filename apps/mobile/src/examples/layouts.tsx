import { Button, FormField, Input, ListItem, Text } from "@kaiwen/ui-native"
import {
  AudioLayout,
  AuthenticationLayout,
  BottomTabLayout,
  ChatLayout,
  DrawerNavigationLayout,
  MasterDetailLayout,
  SettingsLayout,
  StackNavigationLayout,
  StandardScreen,
  TabletAdaptiveLayout,
} from "@kaiwen/ui-native/templates"
import { HomeIcon, UserIcon } from "lucide-react-native"
import * as React from "react"
import { View } from "react-native"

const tabs = [
  { id: "home", label: "Home", icon: HomeIcon },
  { id: "me", label: "Profile", icon: UserIcon },
]

export const StandardScreenExample = () => (
  <View className="h-80">
    <StandardScreen title="Notes" subtitle="24 notes">
      <Text>Content scrolls under the header.</Text>
    </StandardScreen>
  </View>
)
export const StackNavigationLayoutExample = () => (
  <View className="h-80">
    <StackNavigationLayout
      initial="list"
      screens={[
        {
          id: "list",
          title: "Projects",
          render: (push) => <ListItem title="Atlas" disclosure onPress={() => push("detail")} />,
        },
        { id: "detail", title: "Atlas", render: () => <Text className="p-4">Design system</Text> },
      ]}
    />
  </View>
)
export function BottomTabLayoutExample() {
  const [tab, setTab] = React.useState("home")
  return (
    <View className="h-80">
      <BottomTabLayout items={tabs} value={tab} onValueChange={setTab}>
        <Text className="p-4">{tab}</Text>
      </BottomTabLayout>
    </View>
  )
}
export function DrawerNavigationLayoutExample() {
  const [page, setPage] = React.useState("home")
  return (
    <View className="h-80">
      <DrawerNavigationLayout title="Atlas" items={tabs} value={page} onValueChange={setPage}>
        <Text className="p-4">{page}</Text>
      </DrawerNavigationLayout>
    </View>
  )
}
export const SettingsLayoutExample = () => (
  <View className="h-80">
    <SettingsLayout
      title="Settings"
      groups={[
        {
          id: "general",
          title: "General",
          footer: "Applies to this device.",
          children: <ListItem title="Language" description="English" disclosure onPress={() => {}} />,
        },
      ]}
    />
  </View>
)
export const AuthenticationLayoutExample = () => (
  <View className="h-80">
    <AuthenticationLayout title="Sign in">
      <FormField label="Email">
        <Input keyboardType="email-address" />
      </FormField>
      <Button>
        <Text>Continue</Text>
      </Button>
    </AuthenticationLayout>
  </View>
)
export const ChatLayoutExample = () => (
  <View className="h-80">
    <ChatLayout title="Chat" composer={<Text className="border-t border-border p-4">Composer</Text>}>
      <Text className="p-4">Messages</Text>
    </ChatLayout>
  </View>
)
export const AudioLayoutExample = () => (
  <View className="h-80">
    <AudioLayout
      title="Now playing"
      controls={
        <Button>
          <Text>Play</Text>
        </Button>
      }
    >
      <Text className="text-center">Standup recording</Text>
    </AudioLayout>
  </View>
)
export function MasterDetailLayoutExample() {
  const [open, setOpen] = React.useState(false)
  return (
    <View className="h-80">
      <MasterDetailLayout
        title="Messages"
        detailTitle="Release plan"
        showDetail={open}
        onBack={() => setOpen(false)}
        list={<ListItem title="Release plan" onPress={() => setOpen(true)} />}
        detail={<Text className="p-4">We ship on Thursday.</Text>}
      />
    </View>
  )
}
export function TabletAdaptiveLayoutExample() {
  const [tab, setTab] = React.useState("home")
  return (
    <View className="h-80">
      <TabletAdaptiveLayout items={tabs} value={tab} onValueChange={setTab}>
        <Text className="p-4">{tab}</Text>
      </TabletAdaptiveLayout>
    </View>
  )
}
