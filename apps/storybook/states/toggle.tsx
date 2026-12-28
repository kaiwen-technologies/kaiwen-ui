import { Toggle } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { BoldIcon } from "lucide-react"
import { expect, userEvent, within } from "storybook/test"
import { each, show } from "./_shared.tsx"

export const Playground: StoryObj<typeof Toggle> = {
  args: { children: "Bold", variant: "default", size: "default", disabled: false },
  render: (args) => <Toggle {...args} />,
}
export const Variants = each(["default", "outline"], (variant) => (
  <Toggle variant={variant} defaultPressed>
    <BoldIcon />
    Bold
  </Toggle>
))
export const Sizes = each(["sm", "default", "lg"], (size) => (
  <Toggle size={size} variant="outline">
    Bold
  </Toggle>
))
export const Disabled = show([
  ["Off", <Toggle disabled>Bold</Toggle>],
  [
    "On",
    <Toggle disabled defaultPressed>
      Bold
    </Toggle>,
  ],
])
export const Keyboard: StoryObj = {
  render: () => <Toggle>Bold</Toggle>,
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole("button")
    await userEvent.tab()
    await userEvent.keyboard(" ")
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
  },
}
