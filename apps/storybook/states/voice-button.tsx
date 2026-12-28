import { VoiceButton } from "@kaiwen-ui/web/audio"
import { each } from "./_shared.tsx"

export const States = each(["idle", "recording", "processing", "success", "error"], (state) => (
  <VoiceButton state={state} label="Dictate" />
))
export const Sizes = each(["sm", "default", "lg"], (size) => <VoiceButton size={size} label="Dictate" />)
export const Disabled = each(["default", "outline"], (variant) => (
  <VoiceButton variant={variant} label="Dictate" disabled />
))
