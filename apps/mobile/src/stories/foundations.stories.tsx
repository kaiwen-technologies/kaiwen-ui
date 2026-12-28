import { Icon, Text, useTokens } from "@kaiwen/ui-native"
import type { Meta } from "@storybook/react-native"
import { BellIcon, FolderIcon, MicIcon, SearchIcon, SettingsIcon } from "lucide-react-native"
import { ScrollView, View } from "react-native"

export default { title: "Foundations" } satisfies Meta

const names = [
  "background",
  "surface",
  "card",
  "popover",
  "primary",
  "secondary",
  "muted",
  "accent",
  "brand",
  "destructive",
  "success",
  "warning",
  "info",
  "border",
] as const
function Palette() {
  const { colors } = useTokens()
  return (
    <ScrollView contentContainerClassName="gap-2">
      {names.map((n) => (
        <View key={n} className="flex-row items-center gap-3">
          <View className="size-8 rounded-md border border-border" style={{ backgroundColor: colors[n] }} />
          <Text>{n}</Text>
        </View>
      ))}
    </ScrollView>
  )
}
export const Colors = { render: () => <Palette /> }
export const ColorsDark = { render: () => <Palette />, parameters: { mode: "dark" } }
export const Typography = {
  render: () => (
    <View className="gap-3">
      {(["h1", "h2", "h3", "h4", "p", "lead", "large", "small", "muted", "code"] as const).map((v) => (
        <Text key={v} variant={v}>
          {v}: Notes, tasks, voice
        </Text>
      ))}
    </View>
  ),
}
export const Icons = {
  render: () => (
    <View className="gap-4">
      {(["size-4", "size-5", "size-6"] as const).map((s) => (
        <View key={s} className="flex-row gap-4">
          {[BellIcon, FolderIcon, MicIcon, SearchIcon, SettingsIcon].map((i, n) => (
            <Icon key={n} as={i} className={s} />
          ))}
        </View>
      ))}
    </View>
  ),
}
