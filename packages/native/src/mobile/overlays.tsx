import { useT } from "@kaiwen/ui-core"
import type { LucideIcon } from "lucide-react-native"
import * as React from "react"
import { AccessibilityInfo, Modal, Pressable, ScrollView, useWindowDimensions, View } from "react-native"
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler"
import Animated, {
  FadeInDown,
  FadeOutDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { cn } from "../lib/utils.ts"
import { useDuration, useIsRTL } from "../theme.tsx"
import { Icon } from "../ui/icon.tsx"
import { Text } from "../ui/text.tsx"

/** Drives a value between 0 (closed) and 1 (open) and keeps the modal mounted until the exit finishes. */
function usePresence(open: boolean, duration: number) {
  const [mounted, setMounted] = React.useState(open)
  const progress = useSharedValue(0)
  if (open && !mounted) setMounted(true)
  React.useEffect(() => {
    if (!mounted) return
    progress.value = withTiming(open ? 1 : 0, { duration }, (finished) => {
      if (finished && !open) runOnJS(setMounted)(false)
    })
  }, [open, mounted, duration, progress])
  return { mounted, progress }
}

export interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  /** Names the sheet for screen readers when there is no visible title. */
  label?: string
  children: React.ReactNode
  className?: string
}
const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

function Panel({
  side,
  open,
  onOpenChange,
  title,
  label,
  children,
  className,
}: SheetProps & { side: "bottom" | "start" }) {
  const t = useT()
  const insets = useSafeAreaInsets()
  const rtl = useIsRTL()
  const { width, height } = useWindowDimensions()
  const { mounted, progress } = usePresence(open, useDuration(side === "bottom" ? "panel" : "drawer"))
  const drag = useSharedValue(0)
  const bottom = side === "bottom"
  const extent = bottom ? height : Math.min(320, width * 0.85)
  const away = bottom || !rtl ? 1 : -1
  const close = () => onOpenChange(false)

  React.useEffect(() => {
    if (open) drag.value = 0
  }, [open, drag])
  const pan = Gesture.Pan()
    .activeOffsetY(bottom ? [-1000, 8] : [-1000, 1000])
    .activeOffsetX(bottom ? [-1000, 1000] : rtl ? [-1000, 12] : [-12, 1000])
    .onUpdate((e) => {
      drag.value = Math.max(0, bottom ? e.translationY : -e.translationX * away)
    })
    .onEnd((e) => {
      const velocity = bottom ? e.velocityY : -e.velocityX * away
      if (drag.value > extent * 0.25 || velocity > 700) runOnJS(close)()
      else drag.value = withTiming(0, { duration: 120 })
    })
  const backdrop = useAnimatedStyle(() => ({ opacity: progress.value }))
  const panel = useAnimatedStyle(() => {
    const offset = (1 - progress.value) * extent + drag.value
    return { transform: bottom ? [{ translateY: offset }] : [{ translateX: -offset * away }] }
  })
  if (!mounted) return null
  return (
    <Modal
      transparent
      visible
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={close}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View className={cn("flex-1", bottom ? "justify-end" : "flex-row")}>
          <AnimatedPressable
            role="button"
            aria-label={t("common.close")}
            onPress={close}
            className="absolute inset-0 bg-overlay"
            style={backdrop}
          />
          <GestureDetector gesture={pan}>
            <Animated.View
              role="dialog"
              aria-modal
              aria-label={title ?? label}
              accessibilityViewIsModal
              onAccessibilityEscape={close}
              className={cn(
                "bg-surface-elevated",
                bottom ? "max-h-[85%] rounded-t-xl border-t border-border" : "h-full border-e border-border",
                className,
              )}
              style={[
                panel,
                bottom
                  ? { paddingBottom: insets.bottom + 8 }
                  : { width: extent, paddingTop: insets.top, paddingBottom: insets.bottom },
              ]}
            >
              {bottom && <View aria-hidden className="my-2 h-1 w-8 self-center rounded-full bg-border" />}
              {title && (
                <Text role="heading" aria-level="2" className="px-4 pb-2 pt-1 text-md font-semibold">
                  {title}
                </Text>
              )}
              {children}
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </Modal>
  )
}
/** Drag down, tap outside, press back or use the escape gesture to close. */
export const BottomSheet = (props: SheetProps) => <Panel side="bottom" {...props} />
/** Navigation drawer on the reading-start edge. */
export const NavigationDrawer = (props: SheetProps) => <Panel side="start" {...props} />

export interface SheetAction {
  id: string
  label: string
  icon?: LucideIcon
  destructive?: boolean
  disabled?: boolean
  onPress: () => void
}
export function ActionSheet({
  actions,
  ...props
}: Omit<SheetProps, "children"> & { actions: SheetAction[] }) {
  const t = useT()
  return (
    <BottomSheet label={t("common.actions")} {...props}>
      <ScrollView bounces={false}>
        {actions.map((a) => (
          <Pressable
            key={a.id}
            role="menuitem"
            disabled={a.disabled}
            aria-disabled={!!a.disabled}
            onPress={() => {
              props.onOpenChange(false)
              a.onPress()
            }}
            className={cn(
              "min-h-12 flex-row items-center gap-3 px-4 active:bg-accent",
              a.disabled && "opacity-50",
            )}
          >
            {a.icon && (
              <Icon
                as={a.icon}
                className={cn("size-5", a.destructive ? "text-destructive" : "text-muted-foreground")}
              />
            )}
            <Text className={cn("text-base", a.destructive && "text-destructive")}>{a.label}</Text>
          </Pressable>
        ))}
        <Pressable
          role="button"
          onPress={() => props.onOpenChange(false)}
          className="mt-1 min-h-12 items-center justify-center border-t border-separator active:bg-accent"
        >
          <Text className="text-base">{t("common.cancel")}</Text>
        </Pressable>
      </ScrollView>
    </BottomSheet>
  )
}

export interface ToastOptions {
  title: string
  description?: string
  variant?: "default" | "success" | "error"
  action?: { label: string; onPress: () => void }
  /** ms; toasts with an action stay until dismissed when omitted. */
  duration?: number
}
const ToastContext = React.createContext<((toast: ToastOptions) => void) | null>(null)

/** Shows one toast at a time above the bottom inset and announces it. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const t = useT()
  const { bottom } = useSafeAreaInsets()
  const duration = useDuration("base")
  const [toast, setToast] = React.useState<(ToastOptions & { key: number }) | null>(null)
  const count = React.useRef(0)
  const show = React.useCallback((next: ToastOptions) => {
    setToast({ ...next, key: ++count.current })
    AccessibilityInfo.announceForAccessibility([next.title, next.description].filter(Boolean).join(". "))
  }, [])
  React.useEffect(() => {
    const ms = toast?.duration ?? (toast && !toast.action ? 4000 : undefined)
    if (!ms) return
    const timer = setTimeout(() => setToast(null), ms)
    return () => clearTimeout(timer)
  }, [toast])
  return (
    <ToastContext value={show}>
      {children}
      {toast && (
        <View
          pointerEvents="box-none"
          className="absolute inset-x-0 bottom-0 z-50 px-4"
          style={{ paddingBottom: bottom + 16 }}
        >
          <Animated.View
            key={toast.key}
            entering={duration ? FadeInDown.duration(duration) : undefined}
            exiting={duration ? FadeOutDown.duration(duration) : undefined}
          >
            <View
              role="status"
              className="flex-row items-center gap-3 rounded-lg border border-border bg-popover px-4 py-3 shadow-floating"
            >
              <View className="min-w-0 flex-1">
                <Text
                  className={cn(
                    "text-sm font-medium",
                    toast.variant === "error" && "text-destructive",
                    toast.variant === "success" && "text-success",
                  )}
                >
                  {toast.title}
                </Text>
                {toast.description ? (
                  <Text className="text-xs text-muted-foreground">{toast.description}</Text>
                ) : null}
              </View>
              <Pressable
                role="button"
                hitSlop={12}
                onPress={() => {
                  toast.action?.onPress()
                  setToast(null)
                }}
                className="rounded-md px-2 py-1 active:bg-accent"
              >
                <Text className="text-sm font-medium">{toast.action?.label ?? t("common.close")}</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      )}
    </ToastContext>
  )
}
export function useToast() {
  const show = React.useContext(ToastContext)
  if (!show) throw new Error("useToast must be used inside ToastProvider.")
  return show
}
