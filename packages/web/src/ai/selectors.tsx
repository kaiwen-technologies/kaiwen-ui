"use client"

import { useT, type SelectorOption } from "@kaiwen/ui-core"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Button } from "../ui/button.tsx"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command.tsx"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover.tsx"

export interface OptionSelectorProps {
  options: SelectorOption[]
  value?: string
  onValueChange?: (id: string) => void
  label: string
  placeholder?: string
  variant?: React.ComponentProps<typeof Button>["variant"]
  size?: "default" | "sm"
  disabled?: boolean
  className?: string
}
/** Searchable, grouped picker behind ModelSelector, ProviderSelector and AgentSelector. */
export function OptionSelector({
  options,
  value,
  onValueChange,
  label,
  placeholder,
  variant = "ghost",
  size = "sm",
  disabled,
  className,
}: OptionSelectorProps) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const selected = options.find((o) => o.id === value)
  const groups = [...new Set(options.map((o) => o.group))]
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={variant}
          size={size}
          role="combobox"
          aria-expanded={open}
          aria-label={selected ? `${label}: ${selected.name}` : label}
          disabled={disabled}
          className={cn("max-w-60 min-w-0 justify-between", className)}
        >
          <span className="truncate">{selected?.name ?? placeholder ?? label}</span>
          <ChevronsUpDownIcon className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-0">
        <Command>
          <CommandInput placeholder={t("common.search")} />
          <CommandList>
            <CommandEmpty>{t("common.noResults")}</CommandEmpty>
            {groups.map((g) => (
              <CommandGroup key={g ?? ""} heading={g}>
                {options
                  .filter((o) => o.group === g)
                  .map((o) => (
                    <CommandItem
                      key={o.id}
                      value={o.id}
                      keywords={[o.name, o.group ?? ""]}
                      disabled={o.disabled}
                      onSelect={() => {
                        onValueChange?.(o.id)
                        setOpen(false)
                      }}
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate">{o.name}</span>
                        {o.description && (
                          <span className="text-muted-foreground truncate text-xs">{o.description}</span>
                        )}
                      </span>
                      {o.id === value && <CheckIcon />}
                    </CommandItem>
                  ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
type Preset = Omit<OptionSelectorProps, "label"> & { label?: string }
export function ModelSelector(props: Preset) {
  const t = useT()
  return <OptionSelector label={t("ai.model")} placeholder={t("ai.selectModel")} {...props} />
}
export function ProviderSelector(props: Preset) {
  return <OptionSelector label={useT()("ai.provider")} {...props} />
}
export function AgentSelector(props: Preset) {
  return <OptionSelector label={useT()("ai.agent")} {...props} />
}
