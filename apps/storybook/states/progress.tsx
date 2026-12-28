import { Progress } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { show } from "./_shared.tsx"

export const Playground: StoryObj<typeof Progress> = {
  args: { value: 40 },
  argTypes: { value: { control: { type: "range", min: 0, max: 100 } } },
  render: (args) => <Progress aria-label="Upload" {...args} className="max-w-xs" />,
}
export const States = show(
  [
    ["0%", <Progress aria-label="Upload" value={0} />],
    ["62%", <Progress aria-label="Upload" value={62} />],
    ["100%", <Progress aria-label="Upload" value={100} />],
  ],
  true,
)
