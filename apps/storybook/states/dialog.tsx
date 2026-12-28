import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@kaiwen-ui/web"
import type { StoryObj } from "@storybook/react-vite"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"
import { long } from "./_shared.tsx"

const Demo = ({
  body = "The file moves to the trash for 30 days.",
  ...props
}: { body?: string } & React.ComponentProps<typeof Dialog>) => (
  <Dialog {...props}>
    <DialogTrigger asChild>
      <Button variant="outline">Open</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Delete the file?</DialogTitle>
        <DialogDescription>{body}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="destructive">Delete</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)
export const Open: StoryObj = { render: () => <Demo defaultOpen /> }
export const LongText: StoryObj = { render: () => <Demo defaultOpen body={`${long}. `.repeat(40)} /> }
export const Keyboard: StoryObj = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", { name: "Open" })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("dialog", { name: "Delete the file?" })
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}
