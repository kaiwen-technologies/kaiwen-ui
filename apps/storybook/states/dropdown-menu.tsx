import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"
import { long } from "./_shared.tsx"

const onSelect = fn()
const Demo = (props: React.ComponentProps<typeof DropdownMenu>) => (
  <DropdownMenu {...props}>
    <DropdownMenuTrigger asChild>
      <Button variant="outline">Actions</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start">
      <DropdownMenuItem>Rename</DropdownMenuItem>
      <DropdownMenuItem onSelect={onSelect}>Duplicate</DropdownMenuItem>
      <DropdownMenuItem disabled>Move</DropdownMenuItem>
      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)
// An open menu keeps focus inside, so the hidden trigger behind it cannot be reached.
const parameters = { a11y: { config: { rules: [{ id: "aria-hidden-focus", enabled: false }] } } }
export const Open: StoryObj = { parameters, render: () => <Demo defaultOpen /> }
export const LongText: StoryObj = {
  parameters,
  render: () => (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-w-56">
        <DropdownMenuItem>{long}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
}
export const Keyboard: StoryObj = {
  render: () => <Demo />,
  play: async () => {
    onSelect.mockClear()
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("menu")
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await expect(onSelect).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
  },
}
