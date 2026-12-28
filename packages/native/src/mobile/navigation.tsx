import { useT } from "@kaiwen-ui/core"
import { ArrowLeftIcon, ArrowRightIcon, type LucideIcon } from "lucide-react-native"
import * as React from "react"
import { Pressable, ScrollView, View, type PressableProps, type ViewProps } from "react-native"
import { useSafeAreaInsets, type Edge } from "react-native-safe-area-context"
import { cn } from "../lib/utils.ts"
import { useIsRTL } from "../theme.tsx"
import { Icon } from "../ui/icon.tsx"
import { Text } from "../ui/text.tsx"

export interface SafeAreaContainerProps extends ViewProps {
  edges?: readonly Edge[]
}
/** Page root that keeps content clear of notches and system bars on the chosen edges. */
export function SafeAreaContainer({
  edges = ["top", "bottom", "left", "right"],
  className,
  style,
  ...props
}: SafeAreaContainerProps) {
  const insets = useSafeAreaInsets()
  const pad = (e: Edge) => (edges.includes(e) ? insets[e] : 0)
  return (
    <View
      className={cn("flex-1 bg-background", className)}
      style={[
        {
          paddingTop: pad("top"),
          paddingBottom: pad("bottom"),
          paddingLeft: pad("left"),
          paddingRight: pad("right"),
        },
        style,
      ]}
      {...props}
    />
  )
}

export interface IconButtonProps extends Omit<PressableProps, "children"> {
  icon: LucideIcon
  /** Read by screen readers; required because there is no visible text. */
  label: string
  iconClassName?: string
}
/** Square icon control. The hit area is at least 44pt whatever the density. */
export function IconButton({ icon, label, className, iconClassName, disabled, ...props }: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={!!disabled}
      disabled={disabled}
      hitSlop={8}
      className={cn(
        "size-(--k-control) items-center justify-center rounded-md active:bg-accent",
        disabled && "opacity-50",
        className,
      )}
      {...props}
    >
      <Icon as={icon} className={cn("size-5 text-muted-foreground", iconClassName)} />
    </Pressable>
  )
}

export interface AppHeaderProps extends ViewProps {
  title: string
  subtitle?: string
  leading?: React.ReactNode
  actions?: React.ReactNode
  /** Adds the status bar inset. Turn off inside a SafeAreaContainer that already covers the top. */
  safeArea?: boolean
}
export function AppHeader({
  title,
  subtitle,
  leading,
  actions,
  safeArea = true,
  className,
  style,
  ...props
}: AppHeaderProps) {
  const { top } = useSafeAreaInsets()
  return (
    <View
      className={cn("border-b border-separator bg-background px-3", className)}
      style={[safeArea && { paddingTop: top }, style]}
      {...props}
    >
      <View className="min-h-(--k-toolbar) flex-row items-center gap-1">
        {leading}
        <View className="min-w-0 flex-1 px-1">
          <Text role="heading" aria-level="1" numberOfLines={1} className="text-lg font-semibold">
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} className="text-xs text-muted-foreground">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {actions}
      </View>
    </View>
  )
}
export function NavigationHeader({ onBack, ...props }: AppHeaderProps & { onBack: () => void }) {
  const t = useT()
  const rtl = useIsRTL()
  return (
    <AppHeader
      leading={
        <IconButton icon={rtl ? ArrowRightIcon : ArrowLeftIcon} label={t("common.back")} onPress={onBack} />
      }
      {...props}
    />
  )
}

export interface TabItem {
  id: string
  label: string
  icon?: LucideIcon
  badge?: number
}
export interface TabBarProps extends ViewProps {
  items: TabItem[]
  value: string
  onValueChange: (id: string) => void
}
export function BottomTabBar({ items, value, onValueChange, className, style, ...props }: TabBarProps) {
  const { bottom } = useSafeAreaInsets()
  return (
    <View
      role="tablist"
      className={cn("flex-row border-t border-separator bg-background", className)}
      style={[{ paddingBottom: bottom }, style]}
      {...props}
    >
      {items.map((item) => {
        const active = item.id === value
        return (
          <Pressable
            key={item.id}
            role="tab"
            aria-selected={active}
            aria-label={item.badge ? `${item.label}, ${item.badge}` : item.label}
            onPress={() => onValueChange(item.id)}
            className="min-h-12 flex-1 items-center justify-center gap-0.5 py-1.5 active:bg-accent"
          >
            {item.icon && (
              <Icon
                as={item.icon}
                className={cn("size-5", active ? "text-foreground" : "text-subtle-foreground")}
              />
            )}
            <Text
              numberOfLines={1}
              className={cn("text-2xs", active ? "font-medium text-foreground" : "text-subtle-foreground")}
            >
              {item.label}
            </Text>
            {item.badge ? (
              <View className="absolute end-1/4 top-1 min-w-4 items-center rounded-full bg-destructive px-1">
                <Text className="text-2xs text-destructive-foreground">
                  {item.badge > 99 ? "99+" : item.badge}
                </Text>
              </View>
            ) : null}
          </Pressable>
        )
      })}
    </View>
  )
}
export function TopTabs({ items, value, onValueChange, className, ...props }: TabBarProps) {
  return (
    <View className={cn("border-b border-separator bg-background", className)} {...props}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        role="tablist"
        contentContainerClassName="px-2"
      >
        {items.map((item) => {
          const active = item.id === value
          return (
            <Pressable
              key={item.id}
              role="tab"
              aria-selected={active}
              onPress={() => onValueChange(item.id)}
              className={cn(
                "h-(--k-tab) justify-center border-b-2 px-3",
                active ? "border-foreground" : "border-transparent",
              )}
            >
              <Text className={cn("text-sm", active ? "font-medium" : "text-muted-foreground")}>
                {item.label}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}
/** Row of actions above the keyboard or a selection. */
export function Toolbar({ className, ...props }: ViewProps) {
  return (
    <View
      role="toolbar"
      className={cn(
        "min-h-(--k-toolbar) flex-row items-center gap-1 border-t border-separator bg-toolbar px-2",
        className,
      )}
      {...props}
    />
  )
}
export interface FloatingActionButtonProps extends Omit<PressableProps, "children"> {
  icon: LucideIcon
  label: string
  /** Shows the label next to the icon. */
  extended?: boolean
}
export function FloatingActionButton({
  icon,
  label,
  extended,
  className,
  style,
  ...props
}: FloatingActionButtonProps) {
  const { bottom } = useSafeAreaInsets()
  return (
    <Pressable
      role="button"
      aria-label={label}
      className={cn(
        "absolute end-4 h-12 min-w-12 flex-row items-center justify-center gap-2 rounded-lg bg-primary px-3 shadow-floating active:opacity-90",
        className,
      )}
      style={(s) => [{ bottom: bottom + 16 }, typeof style === "function" ? style(s) : style]}
      {...props}
    >
      <Icon as={icon} className="size-5 text-primary-foreground" />
      {extended && <Text className="text-sm font-medium text-primary-foreground">{label}</Text>}
    </Pressable>
  )
}
