import { StatusIcon } from "@kaiwen-ui/web/ai"
import { each } from "./_shared.tsx"

export const Statuses = each(
  ["idle", "pending", "running", "waiting", "success", "error", "cancelled"],
  (status) => <StatusIcon status={status} label />,
)
