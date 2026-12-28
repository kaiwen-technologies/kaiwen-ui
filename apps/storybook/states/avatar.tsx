import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@kaiwen-ui/web"
import { each, show } from "./_shared.tsx"

export const Sizes = each(["sm", "default", "lg"], (size) => (
  <Avatar size={size}>
    <AvatarFallback>MO</AvatarFallback>
  </Avatar>
))
export const States = show([
  [
    "Image cannot load",
    <Avatar>
      <AvatarImage src="/missing.png" alt="Mira Okafor" />
      <AvatarFallback>MO</AvatarFallback>
    </Avatar>,
  ],
  [
    "With status",
    <Avatar>
      <AvatarFallback>MO</AvatarFallback>
      <AvatarBadge />
    </Avatar>,
  ],
])
