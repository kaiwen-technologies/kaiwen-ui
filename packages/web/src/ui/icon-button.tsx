import * as React from "react"
import { Button } from "./button.tsx"
import { Kbd } from "./kbd.tsx"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.tsx"

export interface IconButtonProps extends Omit<React.ComponentProps<typeof Button>, "size" | "aria-label"> {
  /** Accessible name; also shown as the tooltip. */
  label: string
  shortcut?: string
  size?: "xs" | "sm" | "md" | "lg"
  tooltip?: boolean
  side?: React.ComponentProps<typeof TooltipContent>["side"]
}

/** Icon-only button that cannot be rendered without an accessible name. */
export function IconButton({
  label,
  shortcut,
  size = "sm",
  variant = "ghost",
  tooltip = true,
  side,
  ...props
}: IconButtonProps) {
  const sizes = { xs: "icon-xs", sm: "icon-sm", md: "icon", lg: "icon-lg" } as const
  const button = (
    <Button
      type="button"
      variant={variant}
      size={sizes[size]}
      aria-label={label}
      aria-keyshortcuts={shortcut}
      {...props}
    />
  )
  if (!tooltip) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side={side}>
        {label}
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}
