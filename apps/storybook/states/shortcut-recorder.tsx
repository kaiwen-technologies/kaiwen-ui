import { ShortcutRecorder } from "@kaiwen-ui/desktop"
import type { StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, userEvent, within } from "storybook/test"

function Demo() {
  const [value, setValue] = useState("mod+k")
  return (
    <ShortcutRecorder
      label="Search"
      value={value}
      onValueChange={setValue}
      validate={(s) => (s.toLowerCase().endsWith("+s") ? "Taken by Save" : undefined)}
    />
  )
}
export const Keyboard: StoryObj = {
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button")
    await userEvent.click(button)
    await userEvent.keyboard("{Control>}j{/Control}")
    await expect(button).toHaveAccessibleName(/J$/)
  },
}
