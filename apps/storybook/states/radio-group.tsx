import { Label, RadioGroup, RadioGroupItem } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"

const Demo = (props: React.ComponentProps<typeof RadioGroup>) => (
  <RadioGroup aria-label="Density" defaultValue="compact" {...props}>
    {["compact", "comfortable", "touch"].map((v) => (
      <div key={v} className="flex items-center gap-2">
        <RadioGroupItem id={`r-${v}`} value={v} />
        <Label htmlFor={`r-${v}`}>{v}</Label>
      </div>
    ))}
  </RadioGroup>
)
export const Disabled: StoryObj = { render: () => <Demo disabled /> }
export const Keyboard: StoryObj = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await expect(within(canvasElement).getByRole("radio", { name: "comfortable" })).toBeChecked()
  },
}
