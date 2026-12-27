import {
  AgentStatus,
  Badge,
  Button,
  FormField,
  Input,
  Progress,
  Switch,
  Text,
  Textarea,
} from "@kaiwen/ui-native"
import type { Meta } from "@storybook/react-native"
import { ActivityIndicator, View } from "react-native"

export default { title: "States" } satisfies Meta

const long =
  "Quarterly planning notes with every decision, owner and open question from the last three meetings"
const Controls = () => (
  <View className="gap-3">
    <Button>
      <Text>Save</Text>
    </Button>
    <Button variant="outline">
      <Text>Cancel</Text>
    </Button>
    <Input aria-label="Name" placeholder="Name" />
    <View className="flex-row items-center gap-3">
      <Switch aria-label="Sync" checked onCheckedChange={() => {}} />
      <Text>Sync</Text>
    </View>
    <Progress aria-label="Upload" value={40} />
  </View>
)
export const ButtonVariants = {
  render: () => (
    <View className="gap-3">
      {(["default", "secondary", "outline", "ghost", "destructive", "link"] as const).map((v) => (
        <Button key={v} variant={v}>
          <Text>{v}</Text>
        </Button>
      ))}
    </View>
  ),
}
export const ButtonSizes = {
  render: () => (
    <View className="items-start gap-3">
      {(["sm", "default", "lg"] as const).map((s) => (
        <Button key={s} size={s}>
          <Text>{s}</Text>
        </Button>
      ))}
    </View>
  ),
}
export const Disabled = {
  render: () => (
    <View className="gap-3">
      <Button disabled>
        <Text>Save</Text>
      </Button>
      <Input aria-label="Name" editable={false} value="Locked by an admin" />
      <Switch aria-label="Sync" disabled checked onCheckedChange={() => {}} />
    </View>
  ),
}
export const Loading = {
  render: () => (
    <Button disabled accessibilityState={{ busy: true, disabled: true }}>
      <ActivityIndicator />
      <Text>Saving</Text>
    </Button>
  ),
}
export const Error = {
  render: () => (
    <FormField label="Name" error="Names cannot contain a slash.">
      <Input defaultValue="a/b" />
    </FormField>
  ),
}
export const LongText = {
  render: () => (
    <View className="w-56 gap-3">
      <Button>
        <Text numberOfLines={1}>{long}</Text>
      </Button>
      <Badge variant="outline">
        <Text numberOfLines={1}>{long}</Text>
      </Badge>
      <Textarea aria-label="Note" defaultValue={long} />
    </View>
  ),
}
export const AgentStatuses = {
  render: () => (
    <View className="gap-3">
      {(["idle", "pending", "running", "waiting", "success", "error", "cancelled"] as const).map((s) => (
        <AgentStatus key={s} agent={{ id: s, name: "Reviewer", status: s }} />
      ))}
    </View>
  ),
}
export const Light = { render: () => <Controls />, parameters: { mode: "light" } }
export const Dark = { render: () => <Controls />, parameters: { mode: "dark" } }
export const Compact = { render: () => <Controls />, parameters: { density: "compact" } }
export const Comfortable = { render: () => <Controls />, parameters: { density: "comfortable" } }
export const Touch = { render: () => <Controls />, parameters: { density: "touch" } }
export const Turkish = { render: () => <Controls />, parameters: { locale: "tr" } }
export const RightToLeft = { render: () => <Controls />, parameters: { locale: "ar" } }
