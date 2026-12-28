import { useText } from "@kaiwen/ui-core"
import {
  AppHeader,
  IconButton,
  ListItem,
  SafeAreaContainer,
  SearchBar,
  SectionList,
  SegmentedControl,
  useTheme,
  type NativeThemeState,
} from "@kaiwen/ui-native"
import { mobileTemplates, screens, type MobileTemplateId } from "@kaiwen/ui-native/templates"
import type { ThemeConfig } from "@kaiwen/ui-tokens"
import { StatusBar } from "expo-status-bar"
import { XIcon } from "lucide-react-native"
import * as React from "react"
import { Platform, ScrollView, View } from "react-native"
import { examples } from "./examples/generated.ts"
import { fullScreen, opensOver } from "./examples/stage.ts"
import { Providers } from "./providers.tsx"

/** On the web a screen can be opened directly, which the documentation uses for its previews. */
const params = new URLSearchParams(Platform.OS === "web" ? window.location.search : "")
const pick = <T extends string>(name: string, allowed: readonly T[]) =>
  allowed.find((v) => v === params.get(name))

/** Tells the documentation how tall the content is, or that it wants the whole screen. */
const reportSize = (height: number | null) => {
  if (Platform.OS === "web" && window.parent !== window)
    window.parent.postMessage({ source: "kaiwen-docs", type: "size", height }, window.location.origin)
}
function Example({ id }: { id: string }) {
  const Component = examples[id]
  const whole = fullScreen.has(id)
  const tall = whole || opensOver.has(id)
  React.useEffect(() => {
    if (tall) reportSize(null)
  }, [tall])
  if (!Component) return null
  if (whole)
    return (
      <View className="flex-1 bg-background">
        <Component />
      </View>
    )
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="grow justify-center">
      <View
        className="w-full max-w-lg self-center p-5"
        onLayout={(e) => {
          if (!tall) reportSize(Math.ceil(e.nativeEvent.layout.height))
        }}
      >
        <Component />
      </View>
    </ScrollView>
  )
}
function Open({ id }: { id: string }) {
  if (id in screens) {
    const Screen = screens[id as MobileTemplateId]
    return <Screen />
  }
  return <Example id={id} />
}
function Catalog() {
  const x = useText()
  const theme = useTheme()
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState<string>()
  if (open)
    return (
      <View className="flex-1">
        <Open id={open} />
        <View className="absolute bottom-24 end-4 rounded-md border border-border bg-popover">
          <IconButton
            icon={XIcon}
            label={x(["Close preview", "Önizlemeyi kapat"])}
            onPress={() => setOpen(undefined)}
          />
        </View>
      </View>
    )
  const match = (s: string) => s.toLocaleLowerCase().includes(query.toLocaleLowerCase())
  const sections = [
    {
      title: x(["Screens", "Ekranlar"]),
      data: mobileTemplates
        .map((t) => ({
          id: t.id as string,
          title: x(t.title),
          description: x(t.description) as string | undefined,
        }))
        .filter((i) => match(i.title)),
    },
    {
      title: x(["Components", "Bileşenler"]),
      data: Object.keys(examples)
        .map((id) => ({ id, title: id.replaceAll("-", " "), description: undefined as string | undefined }))
        .filter((i) => match(i.title)),
    },
  ].filter((s) => s.data.length)
  return (
    <SafeAreaContainer edges={["left", "right", "bottom"]}>
      <AppHeader title="Kaiwen UI" />
      <View className="gap-2 p-3">
        <SearchBar value={query} onValueChange={setQuery} />
        <SegmentedControl
          label={x(["Theme", "Tema"])}
          value={theme.mode}
          onValueChange={(mode) => theme.update({ mode: mode as NativeThemeState["mode"] })}
          options={[
            { value: "light", label: x(["Light", "Açık"]) },
            { value: "dark", label: x(["Dark", "Koyu"]) },
            { value: "system", label: x(["System", "Sistem"]) },
          ]}
        />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <ListItem
            title={item.title}
            description={item.description}
            disclosure
            onPress={() => setOpen(item.id)}
          />
        )}
      />
    </SafeAreaContainer>
  )
}
export default function App() {
  if (process.env.EXPO_PUBLIC_STORYBOOK === "true") {
    const Storybook = require("../.rnstorybook").default as React.ComponentType
    return <Storybook />
  }
  const id = params.get("screen")
  return <Page id={id} />
}
interface FrameSettings {
  theme?: ThemeConfig
  mode?: NativeThemeState["mode"]
  locale?: string
}
/** The documentation site embeds this app and sends its theme, mode and language. Only the same origin is heard. */
function useFrameSettings() {
  const [settings, setSettings] = React.useState<FrameSettings>({})
  React.useEffect(() => {
    if (Platform.OS !== "web" || window.parent === window) return
    const listen = (e: MessageEvent<{ source?: string; type?: string; settings?: FrameSettings }>) => {
      if (
        e.origin === window.location.origin &&
        e.source === window.parent &&
        e.data?.source === "kaiwen-docs" &&
        e.data.type === "settings"
      )
        setSettings(e.data.settings ?? {})
    }
    window.addEventListener("message", listen)
    window.parent.postMessage({ source: "kaiwen-docs", type: "ready" }, window.location.origin)
    return () => window.removeEventListener("message", listen)
  }, [])
  return settings
}
function Page({ id }: { id: string | null }) {
  const frame = useFrameSettings()
  return (
    <Providers
      key={frame.locale}
      locale={frame.locale ?? pick("locale", ["en", "tr", "ar"])}
      mode={frame.mode ?? pick("mode", ["light", "dark", "system"])}
      theme={frame.theme}
    >
      <StatusBar style="auto" />
      {id ? <Open id={id} /> : <Catalog />}
    </Providers>
  )
}
