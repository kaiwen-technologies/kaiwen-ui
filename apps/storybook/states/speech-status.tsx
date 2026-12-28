import { SpeechStatus } from "@kaiwen-ui/web/audio"
import { each } from "./_shared.tsx"

export const States = each(["idle", "connecting", "listening", "thinking", "speaking", "error"], (state) => (
  <SpeechStatus state={state} />
))
