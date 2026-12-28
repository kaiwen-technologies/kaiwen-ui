import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"
import { each, long, show } from "./_shared.tsx"

const Demo = ({
  items = ["Week", "Month", "Year"],
  trigger,
  ...props
}: { items?: string[]; trigger?: React.ComponentProps<typeof SelectTrigger> } & React.ComponentProps<
  typeof Select
>) => (
  <Select {...props}>
    <SelectTrigger aria-label="Range" className="w-40" {...trigger}>
      <SelectValue placeholder="Range" />
    </SelectTrigger>
    <SelectContent>
      {items.map((i) => (
        <SelectItem key={i} value={i}>
          {i}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)
export const Sizes = each(["sm", "default"], (size) => <Demo defaultValue="Week" trigger={{ size }} />)
export const States = show([
  ["Empty", <Demo />],
  ["Disabled", <Demo disabled defaultValue="Week" />],
  ["Error", <Demo trigger={{ "aria-invalid": true }} />],
  ["Long text", <Demo items={[long, "Short"]} defaultValue={long} />],
  ["200 items", <Demo items={Array.from({ length: 200 }, (_, i) => `Item ${i + 1}`)} />],
])
export const Keyboard: StoryObj = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("listbox")
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await waitFor(() => expect(within(canvasElement).getByRole("combobox")).toHaveTextContent("Month"))
  },
}
