import { Shortcut } from "@kaiwen/ui-desktop"
import type { StoryObj } from "@storybook/react-vite"
import { each } from "./_shared.tsx"

export const Playground: StoryObj<typeof Shortcut> = {
  args: { keys: "mod+shift+p" },
  render: (args) => <Shortcut {...args} />,
}
export const Combinations = each(["mod+k", "mod+shift+p", "alt+ArrowUp", "F2"], (keys) => (
  <Shortcut keys={keys} />
))
