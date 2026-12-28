import { ConnectionStatus } from "@kaiwen-ui/web/ai"
import { each } from "./_shared.tsx"

export const States = each(["online", "connecting", "offline"], (state) => <ConnectionStatus state={state} />)
