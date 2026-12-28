import { useLocale, useT } from "@kaiwen-ui/core"
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon, XIcon, type LucideIcon } from "lucide-react-native"
import * as React from "react"
import {
  FlatList,
  Pressable,
  RefreshControl,
  SectionList as RNSectionList,
  TextInput,
  View,
  type FlatListProps,
  type PressableProps,
  type SectionListProps,
  type TextInputProps,
} from "react-native"
import ReanimatedSwipeable, { type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable"
import { cn } from "../lib/utils.ts"
import { useIsRTL, useTokens } from "../theme.tsx"
import { Icon } from "../ui/icon.tsx"
import { Switch } from "../ui/switch.tsx"
import { Text } from "../ui/text.tsx"
import { IconButton, SafeAreaContainer } from "./navigation.tsx"

export interface ListItemProps extends Omit<PressableProps, "children"> {
  title: string
  description?: string
  icon?: LucideIcon
  leading?: React.ReactNode
  trailing?: React.ReactNode
  /** Shows a disclosure arrow. */
  disclosure?: boolean
  destructive?: boolean
}
export function ListItem({
  title,
  description,
  icon,
  leading,
  trailing,
  disclosure,
  destructive,
  className,
  onPress,
  disabled,
  ...props
}: ListItemProps) {
  const rtl = useIsRTL()
  return (
    <Pressable
      role={onPress ? "button" : undefined}
      onPress={onPress}
      disabled={disabled ?? !onPress}
      aria-disabled={disabled || undefined}
      className={cn(
        "min-h-(--k-table-row) flex-row items-center gap-3 px-4 py-2",
        onPress && "active:bg-accent",
        disabled && "opacity-50",
        className,
      )}
      {...props}
    >
      {leading ??
        (icon && (
          <Icon as={icon} className={cn("size-5 text-muted-foreground", destructive && "text-destructive")} />
        ))}
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className={cn("text-base", destructive && "text-destructive")}>
          {title}
        </Text>
        {description ? (
          <Text numberOfLines={2} className="text-xs text-muted-foreground">
            {description}
          </Text>
        ) : null}
      </View>
      {trailing}
      {disclosure && (
        <Icon as={rtl ? ChevronLeftIcon : ChevronRightIcon} className="size-4 text-subtle-foreground" />
      )}
    </Pressable>
  )
}

export type SettingsRowProps = Omit<ListItemProps, "trailing" | "onPress"> &
  (
    | { type: "switch"; value: boolean; onValueChange: (value: boolean) => void }
    | { type: "value"; value: string; onPress: () => void }
    | { type: "link"; onPress: () => void }
  )
/** A settings line: a switch, a current value that opens a picker, or a link to another screen. */
export function SettingsRow(props: SettingsRowProps) {
  if (props.type === "switch") {
    const { type: _, value, onValueChange, ...rest } = props
    // The switch is the control; the row only forwards taps, so screen readers meet it once.
    return (
      <ListItem
        {...rest}
        role="none"
        accessible={false}
        onPress={() => onValueChange(!value)}
        trailing={
          <Switch
            checked={value}
            onCheckedChange={onValueChange}
            disabled={!!rest.disabled}
            aria-label={rest.title}
          />
        }
      />
    )
  }
  if (props.type === "value") {
    const { type: _, value, ...rest } = props
    return (
      <ListItem
        {...rest}
        disclosure
        aria-label={`${rest.title}, ${value}`}
        trailing={
          <Text numberOfLines={1} className="max-w-[45%] text-sm text-muted-foreground">
            {value}
          </Text>
        }
      />
    )
  }
  const { type: _, ...rest } = props
  return <ListItem {...rest} disclosure />
}

export interface ListSection<T> {
  title: string
  data: T[]
}
export function SectionList<T>({
  className,
  ...props
}: Omit<SectionListProps<T, ListSection<T>>, "renderSectionHeader"> & { className?: string }) {
  return (
    <RNSectionList<T, ListSection<T>>
      className={cn("bg-background", className)}
      stickySectionHeadersEnabled
      renderSectionHeader={({ section }) => (
        <Text
          role="heading"
          aria-level="2"
          className="bg-background px-4 pb-1 pt-4 text-xs font-medium text-muted-foreground"
        >
          {section.title}
        </Text>
      )}
      {...props}
    />
  )
}

/** FlatList with an accessible, theme-colored pull to refresh. */
export function PullToRefresh<T>({
  onRefresh,
  ...props
}: Omit<FlatListProps<T>, "refreshControl" | "onRefresh" | "refreshing"> & {
  onRefresh: () => Promise<unknown>
}) {
  const t = useT()
  const { colors } = useTokens()
  const [refreshing, setRefreshing] = React.useState(false)
  async function refresh() {
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }
  return (
    <FlatList<T>
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void refresh()}
          tintColor={colors["muted-foreground"]}
          colors={[colors.foreground]}
          progressBackgroundColor={colors["surface-elevated"]}
        />
      }
      // Pulling is impossible with a screen reader, so the same refresh is offered as an action.
      accessibilityActions={[{ name: "refresh", label: t("list.refresh") }]}
      onAccessibilityAction={(e) => e.nativeEvent.actionName === "refresh" && void refresh()}
      {...props}
    />
  )
}

export interface SwipeAction {
  id: string
  label: string
  icon: LucideIcon
  destructive?: boolean
  onPress: () => void
}
/** Reveals actions on swipe. The same actions are exposed to assistive technology. */
export function SwipeableRow({ actions, children }: { actions: SwipeAction[]; children: React.ReactNode }) {
  const rtl = useIsRTL()
  const ref = React.useRef<SwipeableMethods>(null)
  const buttons = () => (
    <View className="flex-row">
      {actions.map((a) => (
        <Pressable
          key={a.id}
          role="button"
          aria-label={a.label}
          onPress={() => {
            ref.current?.close()
            a.onPress()
          }}
          className={cn(
            "w-18 items-center justify-center gap-0.5",
            a.destructive ? "bg-destructive" : "bg-secondary",
          )}
        >
          <Icon
            as={a.icon}
            className={cn(
              "size-5",
              a.destructive ? "text-destructive-foreground" : "text-secondary-foreground",
            )}
          />
          <Text
            numberOfLines={1}
            className={cn(
              "text-2xs",
              a.destructive ? "text-destructive-foreground" : "text-secondary-foreground",
            )}
          >
            {a.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
  return (
    <ReanimatedSwipeable
      ref={ref}
      friction={1.5}
      overshootRight={false}
      overshootLeft={false}
      {...(rtl ? { renderLeftActions: buttons } : { renderRightActions: buttons })}
    >
      <View
        className="bg-background"
        accessibilityActions={actions.map((a) => ({ name: a.id, label: a.label }))}
        onAccessibilityAction={(e) => actions.find((a) => a.id === e.nativeEvent.actionName)?.onPress()}
      >
        {children}
      </View>
    </ReanimatedSwipeable>
  )
}

export interface SearchBarProps extends Omit<TextInputProps, "value" | "onChangeText"> {
  value: string
  onValueChange: (value: string) => void
  onCancel?: () => void
}
export function SearchBar({
  value,
  onValueChange,
  onCancel,
  placeholder,
  className,
  ...props
}: SearchBarProps) {
  const t = useT()
  return (
    <View accessibilityRole="search" className={cn("flex-row items-center gap-2", className)}>
      <View className="h-(--k-control-sm) flex-1 flex-row items-center gap-2 rounded-md border border-transparent bg-muted px-2.5 web:focus-within:border-ring">
        <Icon as={SearchIcon} className="size-4 text-muted-foreground" />
        <TextInput
          value={value}
          onChangeText={onValueChange}
          placeholder={placeholder ?? t("common.search")}
          aria-label={placeholder ?? t("common.search")}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          className="h-full min-w-0 flex-1 p-0 text-base text-foreground web:outline-none placeholder:text-muted-foreground"
          {...props}
        />
        {value ? (
          <IconButton
            icon={XIcon}
            label={t("common.clear")}
            onPress={() => onValueChange("")}
            className="size-6"
            iconClassName="size-4"
          />
        ) : null}
      </View>
      {onCancel && (
        <Pressable role="button" hitSlop={8} onPress={onCancel}>
          <Text className="text-base">{t("common.cancel")}</Text>
        </Pressable>
      )}
    </View>
  )
}
export interface SearchScreenProps<T> {
  items: T[]
  /** Text searched for each item. */
  getText: (item: T) => string
  keyExtractor: (item: T) => string
  renderItem: (item: T) => React.ReactElement
  onCancel: () => void
  placeholder?: string
}
/** Full-screen search over local items, matching with the active locale's casing rules. */
export function SearchScreen<T>({
  items,
  getText,
  keyExtractor,
  renderItem,
  onCancel,
  placeholder,
}: SearchScreenProps<T>) {
  const t = useT()
  const [query, setQuery] = React.useState("")
  const { lower } = useLocale()
  const shown = query.trim() ? items.filter((i) => lower(getText(i)).includes(lower(query.trim()))) : items
  return (
    <SafeAreaContainer>
      <SearchBar
        autoFocus
        value={query}
        onValueChange={setQuery}
        onCancel={onCancel}
        placeholder={placeholder}
        className="border-b border-separator px-4 py-2"
      />
      <FlatList
        data={shown}
        keyExtractor={keyExtractor}
        renderItem={({ item }) => renderItem(item)}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text role="status" className="p-6 text-center text-sm text-muted-foreground">
            {t("common.noResults")}
          </Text>
        }
      />
    </SafeAreaContainer>
  )
}
