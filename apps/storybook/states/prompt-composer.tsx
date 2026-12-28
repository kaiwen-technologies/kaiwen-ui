import { PromptComposer } from "@kaiwen-ui/web/ai"
import type { StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, within } from "storybook/test"
import { long, show } from "./_shared.tsx"

const onSubmit = fn()
export const Playground: StoryObj<typeof PromptComposer> = {
  args: { placeholder: "Ask about this project", running: false, disabled: false, onSubmit },
  render: (args) => <PromptComposer {...args} />,
}
export const States = show(
  [
    ["Running", <PromptComposer onSubmit={onSubmit} running onStop={fn()} />],
    ["Disabled", <PromptComposer onSubmit={onSubmit} disabled defaultValue="Offline" />],
    ["Long text", <PromptComposer onSubmit={onSubmit} defaultValue={`${long}. `.repeat(12)} />],
  ],
  true,
)
export const Keyboard: StoryObj = {
  render: () => <PromptComposer onSubmit={onSubmit} />,
  play: async ({ canvasElement }) => {
    onSubmit.mockClear()
    const box = within(canvasElement).getByRole("textbox")
    await userEvent.type(box, "First line{Shift>}{Enter}{/Shift}second line")
    await expect(onSubmit).not.toHaveBeenCalled()
    await userEvent.keyboard("{Enter}")
    await expect(onSubmit).toHaveBeenCalledWith("First line\nsecond line")
  },
}
