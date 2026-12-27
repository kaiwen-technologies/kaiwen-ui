import { ConnectionStatus } from "@kaiwen/ui/ai"
import { each } from "./_shared.tsx"

export const States = each(["online", "connecting", "offline"], (state) => <ConnectionStatus state={state} />)
