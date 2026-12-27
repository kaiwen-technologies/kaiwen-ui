import { CheckIcon, ChevronDownIcon } from "lucide-react-native"
import * as React from "react"
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
  type ScrollViewProps,
  type ViewProps,
} from "react-native"
import { cn } from "../lib/utils.ts"
import { Icon } from "../ui/icon.tsx"
import { Label } from "../ui/label.tsx"
import { Text } from "../ui/text.tsx"
import { BottomSheet } from "./overlays.tsx"

export interface Choice {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export function SegmentedControl({
  options,
  value,
  onValueChange,
  label,
  className,
  ...props
}: { options: Choice[]; value: string; onValueChange: (value: string) => void; label: string } & ViewProps) {
  return (
    <View
      role="radiogroup"
      aria-label={label}
      className={cn("h-(--k-control-sm) flex-row rounded-md bg-muted p-0.5", className)}
      {...props}
    >
      {options.map((o) => {
        const active = o.value === value
        return (
          <Pressable
            key={o.value}
            role="radio"
            aria-checked={active}
            aria-disabled={!!o.disabled}
            disabled={o.disabled}
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => onValueChange(o.value)}
            className={cn(
              "flex-1 items-center justify-center rounded-sm border border-transparent px-2",
              active && "border-border bg-background",
              o.disabled && "opacity-50",
            )}
          >
            <Text
              numberOfLines={1}
              className={cn("text-sm", active ? "font-medium" : "text-muted-foreground")}
            >
              {o.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

/** Single choice that opens in a bottom sheet, which stays usable for long lists on small screens. */
export function Picker({
  options,
  value,
  onValueChange,
  label,
  placeholder,
  disabled,
  className,
}: {
  options: Choice[]
  value?: string
  onValueChange: (value: string) => void
  label: string
  placeholder?: string
  disabled?: boolean
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const selected = options.find((o) => o.value === value)
  return (
    <>
      <Pressable
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        accessibilityValue={{ text: selected?.label ?? placeholder }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={cn(
          "h-(--k-control) flex-row items-center gap-2 rounded-md border border-input bg-background px-3 active:bg-accent",
          disabled && "opacity-50",
          className,
        )}
      >
        <Text numberOfLines={1} className={cn("flex-1 text-base", !selected && "text-muted-foreground")}>
          {selected?.label ?? placeholder ?? label}
        </Text>
        <Icon as={ChevronDownIcon} className="size-4 text-muted-foreground" />
      </Pressable>
      <BottomSheet open={open} onOpenChange={setOpen} title={label}>
        <ScrollView role="radiogroup" aria-label={label}>
          {options.map((o) => (
            <Pressable
              key={o.value}
              role="radio"
              aria-checked={o.value === value}
              aria-disabled={!!o.disabled}
              disabled={o.disabled}
              onPress={() => {
                onValueChange(o.value)
                setOpen(false)
              }}
              className={cn(
                "min-h-12 flex-row items-center gap-3 px-4 py-2 active:bg-accent",
                o.disabled && "opacity-50",
              )}
            >
              <View className="flex-1">
                <Text className="text-base">{o.label}</Text>
                {o.description ? (
                  <Text className="text-xs text-muted-foreground">{o.description}</Text>
                ) : null}
              </View>
              {o.value === value && <Icon as={CheckIcon} className="size-5" />}
            </Pressable>
          ))}
        </ScrollView>
      </BottomSheet>
    </>
  )
}

/** Scrollable form that keeps the focused field above the keyboard. */
export function KeyboardAwareForm({
  children,
  className,
  contentContainerClassName,
  offset = 0,
  ...props
}: ScrollViewProps & { offset?: number }) {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={offset}
      className={cn("flex-1", className)}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerClassName={cn("gap-(--k-form-gap) p-4", contentContainerClassName)}
        {...props}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
export interface FormFieldProps extends ViewProps {
  label: string
  description?: string
  error?: string
  required?: boolean
}
export function FormField({
  label,
  description,
  error,
  required,
  className,
  children,
  ...props
}: FormFieldProps) {
  const id = React.useId()
  const child = React.isValidElement<{
    "aria-labelledby"?: string
    "aria-label"?: string
    "aria-invalid"?: boolean
  }>(children)
    ? React.cloneElement(children, {
        "aria-labelledby": id,
        "aria-label": children.props["aria-label"] ?? label,
        ...(Platform.OS === "web" ? { "aria-invalid": !!error } : {}),
      })
    : children
  return (
    <View className={cn("gap-1.5", className)} {...props}>
      <Label nativeID={id}>{required ? `${label} *` : label}</Label>
      {child}
      {error ? (
        <Text role="alert" className="text-xs text-destructive">
          {error}
        </Text>
      ) : description ? (
        <Text className="text-xs text-muted-foreground">{description}</Text>
      ) : null}
    </View>
  )
}
