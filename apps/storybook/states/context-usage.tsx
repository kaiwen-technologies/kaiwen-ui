import { ContextUsage } from "@kaiwen-ui/web/ai"
import type { StoryObj } from "@storybook/react-vite"
import { show } from "./_shared.tsx"

export const Playground: StoryObj<typeof ContextUsage> = {
  args: { used: 42_000, total: 200_000 },
  render: (args) => <ContextUsage {...args} />,
}
export const States = show([
  ["Empty", <ContextUsage used={0} total={200_000} />],
  ["Nearly full", <ContextUsage used={186_000} total={200_000} />],
  ["Over the limit", <ContextUsage used={210_000} total={200_000} />],
])
