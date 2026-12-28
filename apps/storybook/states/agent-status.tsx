import { AgentStatus } from "@kaiwen-ui/web/ai"
import { each } from "./_shared.tsx"

export const Statuses = each(
  ["idle", "pending", "running", "waiting", "success", "error", "cancelled"],
  (status) => <AgentStatus status={status} name="Reviewer" detail="Reading 12 files" />,
)
