import { Slider } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import { show } from "./_shared.tsx"

export const Playground: StoryObj<typeof Slider> = {
  args: { min: 0, max: 100, step: 1, disabled: false, defaultValue: [40] },
  render: (args) => <Slider aria-label="Volume" {...args} className="max-w-xs" />,
}
export const States = show(
  [
    ["Range", <Slider aria-label="Price" defaultValue={[20, 70]} />],
    ["Disabled", <Slider aria-label="Volume" disabled defaultValue={[40]} />],
    ["Steps of 25", <Slider aria-label="Opacity" step={25} defaultValue={[50]} />],
  ],
  true,
)
export const Vertical: StoryObj = {
  render: () => <Slider aria-label="Gain" orientation="vertical" defaultValue={[60]} className="h-40" />,
}
export const Keyboard: StoryObj = {
  render: () => <Slider aria-label="Volume" defaultValue={[40]} className="max-w-xs" />,
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}{End}")
    await expect(within(canvasElement).getByRole("slider")).toHaveAttribute("aria-valuenow", "100")
  },
}
