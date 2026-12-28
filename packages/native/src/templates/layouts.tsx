import * as React from "react"
import { useWindowDimensions, View } from "react-native"
import { ScrollView } from "react-native"
import { KeyboardAwareForm } from "../mobile/forms.tsx"
import {
  AppHeader,
  BottomTabBar,
  IconButton,
  NavigationHeader,
  SafeAreaContainer,
  type AppHeaderProps,
  type TabItem,
} from "../mobile/navigation.tsx"
import { NavigationDrawer } from "../mobile/overlays.tsx"
import { ListItem } from "../mobile/lists.tsx"
import { Text } from "../ui/text.tsx"
import { MenuIcon } from "lucide-react-native"
import { useText } from "@kaiwen/ui-core"

type Slot = React.ReactNode
type Header = Pick<AppHeaderProps, "title" | "subtitle" | "actions">
/** Width from which two panes fit side by side. */
export const TABLET_WIDTH = 720
export const useIsTablet = () => useWindowDimensions().width >= TABLET_WIDTH

/** Header above scrolling content. */
export function StandardScreen({
  scroll = true,
  footer,
  children,
  onBack,
  ...header
}: Header & { scroll?: boolean; footer?: Slot; onBack?: () => void; children: Slot }) {
  return (
    <SafeAreaContainer edges={["left", "right", "bottom"]}>
      {onBack ? <NavigationHeader onBack={onBack} {...header} /> : <AppHeader {...header} />}
      {scroll ? (
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 p-4"
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View className="flex-1">{children}</View>
      )}
      {footer}
    </SafeAreaContainer>
  )
}
export interface StackScreen {
  id: string
  title: string
  subtitle?: string
  actions?: Slot
  render: (push: (id: string) => void) => Slot
}
/** Small in-memory stack for previews and nested flows. Use your router for the application itself. */
export function StackNavigationLayout({ screens, initial }: { screens: StackScreen[]; initial: string }) {
  const [stack, setStack] = React.useState([initial])
  const screen = screens.find((s) => s.id === stack.at(-1)) ?? screens[0]!
  const push = (id: string) => setStack((s) => [...s, id])
  return (
    <StandardScreen
      title={screen.title}
      subtitle={screen.subtitle}
      actions={screen.actions}
      onBack={stack.length > 1 ? () => setStack((s) => s.slice(0, -1)) : undefined}
      scroll={false}
    >
      {screen.render(push)}
    </StandardScreen>
  )
}
/** Main destinations at the bottom. Each child renders its own header. */
export function BottomTabLayout({
  items,
  value,
  onValueChange,
  children,
}: {
  items: TabItem[]
  value: string
  onValueChange: (id: string) => void
  children: Slot
}) {
  return (
    <View className="flex-1 bg-background">
      <View className="flex-1">{children}</View>
      <BottomTabBar items={items} value={value} onValueChange={onValueChange} />
    </View>
  )
}
/** Menu that slides in on phones and stays visible on tablets. */
export function DrawerNavigationLayout({
  items,
  value,
  onValueChange,
  title,
  header,
  actions,
  children,
}: {
  items: TabItem[]
  value: string
  onValueChange: (id: string) => void
  title: string
  header?: Slot
  actions?: Slot
  children: Slot
}) {
  const x = useText()
  const [open, setOpen] = React.useState(false)
  const list = items.map((i) => (
    <ListItem
      key={i.id}
      title={i.label}
      icon={i.icon}
      aria-selected={i.id === value}
      className={i.id === value ? "bg-accent" : undefined}
      onPress={() => {
        onValueChange(i.id)
        setOpen(false)
      }}
    />
  ))
  if (useIsTablet())
    return (
      <View className="flex-1 flex-row bg-background">
        <View className="w-64 border-e border-border pt-4">
          {header}
          {list}
        </View>
        <View className="flex-1">
          <AppHeader title={title} actions={actions} />
          {children}
        </View>
      </View>
    )
  return (
    <SafeAreaContainer edges={["left", "right", "bottom"]}>
      <AppHeader
        title={title}
        actions={actions}
        leading={
          <IconButton icon={MenuIcon} label={x(["Open menu", "Menüyü aç"])} onPress={() => setOpen(true)} />
        }
      />
      <View className="flex-1">{children}</View>
      <NavigationDrawer open={open} onOpenChange={setOpen} label={x(["Navigation", "Gezinme"])}>
        {header}
        {list}
      </NavigationDrawer>
    </SafeAreaContainer>
  )
}
/** Titled groups of rows, edge to edge. */
export function SettingsLayout({
  groups,
  onBack,
  ...header
}: Header & {
  onBack?: () => void
  groups: { id: string; title?: string; footer?: string; children: Slot }[]
}) {
  return (
    <SafeAreaContainer edges={["left", "right", "bottom"]}>
      {onBack ? <NavigationHeader onBack={onBack} {...header} /> : <AppHeader {...header} />}
      <ScrollView className="flex-1" contentContainerClassName="pb-8">
        {groups.map((g) => (
          <View key={g.id} className="pt-4">
            {g.title && (
              <Text
                role="heading"
                aria-level="2"
                className="px-4 pb-1 text-xs font-medium text-muted-foreground"
              >
                {g.title}
              </Text>
            )}
            <View className="border-y border-border">{g.children}</View>
            {g.footer && <Text className="px-4 pt-1.5 text-xs text-muted-foreground">{g.footer}</Text>}
          </View>
        ))}
      </ScrollView>
    </SafeAreaContainer>
  )
}
/** Centered form that stays above the keyboard and keeps a readable width on tablets. */
export function AuthenticationLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: string
  children: Slot
  footer?: Slot
}) {
  return (
    <SafeAreaContainer>
      <KeyboardAwareForm contentContainerClassName="grow justify-center p-6">
        <View className="w-full max-w-sm gap-4 self-center">
          <View className="gap-1 pb-2">
            <Text role="heading" aria-level="1" className="text-2xl font-semibold">
              {title}
            </Text>
            {description && <Text className="text-sm text-muted-foreground">{description}</Text>}
          </View>
          {children}
          {footer}
        </View>
      </KeyboardAwareForm>
    </SafeAreaContainer>
  )
}
/** Messages fill the screen; the composer keeps its place above the keyboard. */
export function ChatLayout({
  composer,
  children,
  onBack,
  ...header
}: Header & { composer: Slot; onBack?: () => void; children: Slot }) {
  return (
    <StandardScreen {...header} onBack={onBack} scroll={false} footer={composer}>
      {children}
    </StandardScreen>
  )
}
/** Large visual area above fixed transport controls. */
export function AudioLayout({
  controls,
  children,
  onBack,
  ...header
}: Header & { controls: Slot; onBack?: () => void; children: Slot }) {
  return (
    <StandardScreen {...header} onBack={onBack} scroll={false}>
      <ScrollView className="flex-1" contentContainerClassName="grow justify-center gap-4 p-4">
        {children}
      </ScrollView>
      <View className="gap-3 border-t border-border p-4">{controls}</View>
    </StandardScreen>
  )
}
/** Side by side on tablets, one at a time on phones. */
export function MasterDetailLayout({
  list,
  detail,
  showDetail,
  onBack,
  title,
  detailTitle,
  actions,
}: {
  list: Slot
  detail: Slot
  showDetail: boolean
  onBack: () => void
  title: string
  detailTitle: string
  actions?: Slot
}) {
  if (useIsTablet())
    return (
      <View className="flex-1 flex-row bg-background">
        <View className="w-80 border-e border-border">
          <AppHeader title={title} actions={actions} />
          {list}
        </View>
        <View className="flex-1">
          <AppHeader title={detailTitle} />
          {detail}
        </View>
      </View>
    )
  return showDetail ? (
    <StandardScreen title={detailTitle} onBack={onBack} scroll={false}>
      {detail}
    </StandardScreen>
  ) : (
    <StandardScreen title={title} actions={actions} scroll={false}>
      {list}
    </StandardScreen>
  )
}
/** Bottom tabs on phones, a labelled side rail on tablets. */
export function TabletAdaptiveLayout({
  items,
  value,
  onValueChange,
  children,
}: {
  items: TabItem[]
  value: string
  onValueChange: (id: string) => void
  children: Slot
}) {
  if (!useIsTablet())
    return (
      <BottomTabLayout items={items} value={value} onValueChange={onValueChange}>
        {children}
      </BottomTabLayout>
    )
  return (
    <SafeAreaContainer className="flex-row">
      <View role="tablist" className="w-56 border-e border-border pt-2">
        {items.map((i) => (
          <ListItem
            key={i.id}
            title={i.label}
            icon={i.icon}
            role="tab"
            aria-selected={i.id === value}
            className={i.id === value ? "bg-accent" : undefined}
            onPress={() => onValueChange(i.id)}
          />
        ))}
      </View>
      <View className="flex-1">{children}</View>
    </SafeAreaContainer>
  )
}
