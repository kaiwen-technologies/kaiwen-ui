import { Badge } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { each, long, show } from "./_shared.tsx"

export const Playground: StoryObj<typeof Badge> = {
  args: { children: "Beta", variant: "secondary" },
  render: (args) => <Badge {...args} />,
}
export const Variants = each(
  ["default", "secondary", "outline", "destructive", "ghost", "link"],
  (variant) => <Badge variant={variant}>Beta</Badge>,
)
export const EdgeCases = show([
  ["Number", <Badge>1,284</Badge>],
  [
    "Long text",
    <Badge variant="outline" className="max-w-40">
      <span className="truncate">{long}</span>
    </Badge>,
  ],
])
