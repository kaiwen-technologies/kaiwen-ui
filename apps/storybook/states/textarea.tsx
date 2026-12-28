import { Textarea } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { long, show } from "./_shared.tsx"

export const Playground: StoryObj<typeof Textarea> = {
  args: { placeholder: "Write a note", disabled: false, rows: 3, "aria-label": "Note" },
  render: (args) => <Textarea {...args} className="max-w-md" />,
}
export const States = show(
  [
    ["Disabled", <Textarea aria-label="Note" disabled defaultValue="Locked" />],
    ["Error", <Textarea aria-label="Note" aria-invalid defaultValue="Too short" />],
    ["Grows with its text", <Textarea aria-label="Note" defaultValue={`${long}. `.repeat(4)} />],
  ],
  true,
)
