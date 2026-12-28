import { ApprovalRequest } from "@kaiwen-ui/web/ai"
import type { StoryObj } from "@storybook/react-vite"
import { long, show } from "./_shared.tsx"

export const Playground: StoryObj<typeof ApprovalRequest> = {
  args: { title: "Send the report?", description: "The report goes to 4 people.", destructive: false },
  render: (args) => <ApprovalRequest {...args} />,
}
export const States = show(
  [
    [
      "Destructive",
      <ApprovalRequest
        destructive
        title="Delete the branch?"
        description="This cannot be undone."
        approveLabel="Delete"
      />,
    ],
    ["Approved", <ApprovalRequest title="Send the report?" description="To 4 people." decision="approved" />],
    ["Denied", <ApprovalRequest title="Delete the logs?" description="From March." decision="denied" />],
    ["Long text", <ApprovalRequest title={long} description={`${long}. `.repeat(3)} />],
  ],
  true,
)
