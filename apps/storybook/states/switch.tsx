import { Switch, Label } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import { long, show } from "./_shared.tsx"

const Demo = ({
  id,
  label = "Sync on battery",
  ...props
}: { id: string; label?: string } & React.ComponentProps<typeof Switch>) => (
  <div className="flex items-start gap-2">
    <Switch id={id} {...props} />
    <Label htmlFor={id}>{label}</Label>
  </div>
)
export const Playground: StoryObj<typeof Switch> = {
  args: { disabled: false },
  render: (args) => <Switch aria-label="Sync on battery" {...args} />,
}
export const States = show([
  ["Off", <Demo id="a" />],
  ["On", <Demo id="b" defaultChecked />],
  ["Disabled", <Demo id="c" disabled />],
  ["Disabled, on", <Demo id="d" disabled defaultChecked />],
  ["Error", <Demo id="e" aria-invalid />],
])
export const LongText: StoryObj = {
  render: () => (
    <div className="max-w-56">
      <Demo id="f" label={long} />
    </div>
  ),
}
export const Keyboard: StoryObj = {
  render: () => <Demo id="g" />,
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.keyboard(" ")
    await expect(within(canvasElement).getByRole("switch")).toBeChecked()
  },
}
