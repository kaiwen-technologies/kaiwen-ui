import { TreeView, type TreeNode } from "@kaiwen/ui-desktop"
import type { StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { long } from "./_shared.tsx"

const nodes: TreeNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "app", name: "app.tsx" },
      { id: "main", name: "main.tsx" },
    ],
  },
  { id: "readme", name: "README.md" },
]
export const TenThousandNodes: StoryObj = {
  render: () => (
    <div className="h-96 rounded-md border">
      <TreeView
        label="Files"
        virtual
        nodes={Array.from({ length: 10_000 }, (_, i) => ({ id: `${i}`, name: `file-${i}.ts` }))}
      />
    </div>
  ),
}
export const LongText: StoryObj = {
  render: () => (
    <div className="w-56 rounded-md border">
      <TreeView
        label="Files"
        nodes={[{ id: "a", name: long, children: [{ id: "b", name: long }] }]}
        defaultExpanded={["a"]}
      />
    </div>
  ),
}
export const Empty: StoryObj = { render: () => <TreeView label="Files" nodes={[]} /> }
export const Keyboard: StoryObj = {
  render: () => <TreeView label="Files" nodes={nodes} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}{ArrowDown}")
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /app\.tsx/ })).toHaveFocus())
    await userEvent.keyboard("{ArrowLeft}")
    await waitFor(() => expect(canvas.getByRole("treeitem", { name: /^src/ })).toHaveFocus())
    await userEvent.keyboard("{ArrowLeft}")
    await waitFor(() => expect(canvas.queryByRole("treeitem", { name: /app\.tsx/ })).toBeNull())
  },
}
