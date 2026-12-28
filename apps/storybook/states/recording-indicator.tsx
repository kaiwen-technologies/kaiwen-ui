import { RecordingIndicator } from "@kaiwen-ui/web/audio"
import type { StoryObj } from "@storybook/react-vite"
import { show } from "./_shared.tsx"

export const Playground: StoryObj<typeof RecordingIndicator> = {
  args: { state: "recording", elapsed: 64 },
  render: (args) => <RecordingIndicator {...args} />,
}
export const States = show([
  ["Recording", <RecordingIndicator elapsed={4} />],
  ["Paused", <RecordingIndicator state="paused" elapsed={64} />],
  ["Over an hour", <RecordingIndicator elapsed={7384} />],
])
