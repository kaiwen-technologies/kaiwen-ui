"use client"

import { useT } from "@kaiwen-ui/core"
import { ChevronDownIcon } from "lucide-react"
import * as React from "react"
import { Button } from "./button.tsx"
import { ButtonGroup } from "./button-group.tsx"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu.tsx"

export interface SplitButtonProps extends React.ComponentProps<typeof Button> {
  /** DropdownMenuItem elements for the secondary actions. */
  menu: React.ReactNode
  menuLabel?: string
}
export function SplitButton({
  menu,
  menuLabel,
  variant = "outline",
  size,
  disabled,
  ...props
}: SplitButtonProps) {
  const t = useT()
  return (
    <ButtonGroup>
      <Button variant={variant} size={size} disabled={disabled} {...props} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={variant}
            size={size === "sm" ? "icon-sm" : "icon"}
            disabled={disabled}
            aria-label={menuLabel ?? t("common.actions")}
          >
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">{menu}</DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
