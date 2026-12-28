import { IconButton } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { StarIcon } from "lucide-react"
import { each } from "./_shared.tsx"

export const Playground: StoryObj<typeof IconButton> = {
  args: { label: "Add to favorites", size: "md", variant: "ghost", disabled: false },
  render: (args) => (
    <IconButton {...args}>
      <StarIcon />
    </IconButton>
  ),
}
export const Sizes = each(["xs", "sm", "md", "lg"], (size) => (
  <IconButton label="Favorite" size={size} variant="outline">
    <StarIcon />
  </IconButton>
))
export const Disabled = each(["ghost", "outline"], (variant) => (
  <IconButton label="Favorite" variant={variant} disabled>
    <StarIcon />
  </IconButton>
))
