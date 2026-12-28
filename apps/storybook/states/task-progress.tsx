import { TaskProgress } from "@kaiwen-ui/web/ai"
import type { StoryObj } from "@storybook/react-vite"
import { long, show } from "./_shared.tsx"

export const Playground: StoryObj<typeof TaskProgress> = {
  args: { label: "Indexing files", value: 12, max: 40, status: "running" },
  render: (args) => <TaskProgress {...args} />,
}
export const States = show(
  [
    ["Running", <TaskProgress label="Indexing" value={3} max={9} status="running" />],
    ["Error", <TaskProgress label="Indexing" value={3} max={9} status="error" />],
    ["Done", <TaskProgress label="Indexing" value={9} max={9} status="success" />],
    ["Long text", <TaskProgress label={long} value={5} max={9} />],
  ],
  true,
)
