import { useText } from "@kaiwen/ui-core"
import { AppHeader, IconButton, ListItem, SafeAreaContainer, SearchBar, SectionList, SegmentedControl, useTheme, type NativeThemeState } from "@kaiwen/ui-native"
import { mobileTemplates, screens, type MobileTemplateId } from "@kaiwen/ui-native/templates"
import { StatusBar } from "expo-status-bar"
import { XIcon } from "lucide-react-native"
import * as React from "react"
import { Platform, ScrollView, View } from "react-native"
import { examples } from "./examples/generated.ts"
import { Providers } from "./providers.tsx"

/** On the web a screen can be opened directly, which the documentation uses for its previews. */
const params = new URLSearchParams(Platform.OS === "web" ? window.location.search : "")
const pick = <T extends string>(name: string, allowed: readonly T[]) => allowed.find((v) => v === params.get(name))

function Example({ id }: { id: string }) {
  const Component = examples[id]
  return Component ? <ScrollView className="flex-1 bg-background" contentContainerClassName="grow justify-center p-6"><Component /></ScrollView> : null
}
function Open({ id }: { id: string }) {
  if (id in screens) { const Screen = screens[id as MobileTemplateId]; return <Screen /> }
  return <Example id={id} />
}
function Catalog() {
  const x = useText()
  const theme = useTheme()
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState<string>()
  if (open) return <View className="flex-1"><Open id={open} /><View className="absolute bottom-24 end-4 rounded-md border border-border bg-popover"><IconButton icon={XIcon} label={x(["Close preview", "Önizlemeyi kapat"])} onPress={() => setOpen(undefined)} /></View></View>
  const match = (s: string) => s.toLocaleLowerCase().includes(query.toLocaleLowerCase())
  const sections = [
    { title: x(["Screens", "Ekranlar"]), data: mobileTemplates.map((t) => ({ id: t.id as string, title: x(t.title), description: x(t.description) as string | undefined })).filter((i) => match(i.title)) },
    { title: x(["Components", "Bileşenler"]), data: Object.keys(examples).map((id) => ({ id, title: id.replaceAll("-", " "), description: undefined as string | undefined })).filter((i) => match(i.title)) },
  ].filter((s) => s.data.length)
  return (
    <SafeAreaContainer edges={["left", "right", "bottom"]}>
      <AppHeader title="Kaiwen UI" />
      <View className="gap-2 p-3">
        <SearchBar value={query} onValueChange={setQuery} />
        <SegmentedControl label={x(["Theme", "Tema"])} value={theme.mode} onValueChange={(mode) => theme.update({ mode: mode as NativeThemeState["mode"] })} options={[{ value: "light", label: x(["Light", "Açık"]) }, { value: "dark", label: x(["Dark", "Koyu"]) }, { value: "system", label: x(["System", "Sistem"]) }]} />
      </View>
      <SectionList sections={sections} keyExtractor={(i) => i.id} renderItem={({ item }) => <ListItem title={item.title} description={item.description} disclosure onPress={() => setOpen(item.id)} />} />
    </SafeAreaContainer>
  )
}
export default function App() {
  if (process.env.EXPO_PUBLIC_STORYBOOK === "true") { const Storybook = require("../.rnstorybook").default as React.ComponentType; return <Storybook /> }
  const id = params.get("screen")
  return <Providers locale={pick("locale", ["en", "tr", "ar"])} mode={pick("mode", ["light", "dark", "system"])}><StatusBar style="auto" />{id ? <Open id={id} /> : <Catalog />}</Providers>
}
