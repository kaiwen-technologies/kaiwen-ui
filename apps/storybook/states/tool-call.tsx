import { ToolCall } from "@kaiwen-ui/web/ai"
import type { StoryObj } from "@storybook/react-vite"
import { each, long } from "./_shared.tsx"

export const Playground: StoryObj<typeof ToolCall> = {
  args: {
    name: "search_files",
    status: "success",
    defaultOpen: true,
    input: { query: "retry" },
    output: "3 matches",
  },
  render: (args) => <ToolCall {...args} />,
}
export const Statuses = each(
  ["pending", "running", "waiting", "success", "error", "cancelled"],
  (status) => (
    <ToolCall
      name="run_tests"
      status={status}
      input={{ suite: "unit" }}
      output={status === "error" ? "Exit code 1" : undefined}
    />
  ),
  true,
)
export const LongText: StoryObj = {
  render: () => (
    <div className="max-w-72">
      <ToolCall
        name="search_every_file_in_the_whole_workspace"
        status="success"
        defaultOpen
        input={{ query: long }}
        output={`${long} `.repeat(12)}
      />
    </div>
  ),
}
