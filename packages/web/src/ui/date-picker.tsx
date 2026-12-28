"use client"

import { useLocale } from "@kaiwen-ui/core"
import { CalendarIcon } from "lucide-react"
import * as React from "react"
import { cn } from "../lib/utils.ts"
import { Button } from "./button.tsx"
import { Calendar } from "./calendar.tsx"
import { Popover, PopoverContent, PopoverTrigger } from "./popover.tsx"

export interface DatePickerProps {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date | undefined) => void
  placeholder?: string
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
}

export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder,
  className,
  ...props
}: DatePickerProps) {
  const { t, date, locale } = useLocale()
  const [open, setOpen] = React.useState(false)
  const [own, setOwn] = React.useState(defaultValue)
  const selected = value ?? own
  const intl = (o: Intl.DateTimeFormatOptions) => (d: Date) => new Intl.DateTimeFormat(locale, o).format(d)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("w-48 justify-start", !selected && "text-muted-foreground", className)}
          {...props}
        >
          <CalendarIcon />
          {selected ? date(selected) : (placeholder ?? t("date.pick"))}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          weekStartsOn={/^en(-US)?$/.test(locale) ? 0 : 1}
          formatters={{
            formatCaption: intl({ month: "long", year: "numeric" }),
            formatWeekdayName: intl({ weekday: "short" }),
          }}
          onSelect={(d) => {
            setOwn(d)
            onValueChange?.(d)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
