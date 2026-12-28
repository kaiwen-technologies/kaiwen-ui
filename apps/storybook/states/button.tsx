import { Button, Spinner } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { PlusIcon } from "lucide-react"
import { expect, fn, userEvent, within } from "storybook/test"
import { each, long, show } from "./_shared.tsx"

export const Playground: StoryObj<typeof Button> = {
  args: { children: "Save changes", variant: "default", size: "default", disabled: false },
  render: (args) => <Button {...args} />,
}
export const Variants = each(
  ["default", "outline", "secondary", "ghost", "destructive", "link"],
  (variant) => <Button variant={variant}>Save</Button>,
)
export const Sizes = each(["xs", "sm", "default", "lg"], (size) => (
  <Button size={size}>
    <PlusIcon />
    New note
  </Button>
))
export const Disabled = each(["default", "outline", "ghost", "destructive"], (variant) => (
  <Button variant={variant} disabled>
    Save
  </Button>
))
export const Loading = show([
  [
    "Busy",
    <Button disabled aria-busy>
      <Spinner />
      Saving
    </Button>,
  ],
])
export const LongText: StoryObj = {
  render: () => (
    <div className="w-56 rounded-md border p-2">
      <Button className="w-full">
        <span className="truncate">{long}</span>
      </Button>
    </div>
  ),
}
const onClick = fn()
export const Keyboard: StoryObj = {
  render: () => <Button onClick={onClick}>Press Enter or Space</Button>,
  play: async ({ canvasElement }) => {
    onClick.mockClear()
    await userEvent.tab()
    await expect(within(canvasElement).getByRole("button")).toHaveFocus()
    await userEvent.keyboard("{Enter} ")
    await expect(onClick).toHaveBeenCalledTimes(2)
  },
}
