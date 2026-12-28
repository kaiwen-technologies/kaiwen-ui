import { useT } from "@kaiwen-ui/core"
import { AppHeader, Button, IconButton, Input, SafeAreaContainer, Text } from "@kaiwen-ui/native"
import { Trash2Icon } from "lucide-react-native"
import * as React from "react"
import { FlatList, View } from "react-native"
import { storage } from "./storage"

const key = "titles"
const load = (): string[] => {
  try {
    const saved: unknown = JSON.parse(storage.get(key) ?? "[]")
    return Array.isArray(saved) ? saved.filter((v) => typeof v === "string") : []
  } catch {
    return []
  }
}
/** Example screen with saved data. Replace it with your own. */
export function Home() {
  const t = useT()
  const [titles, setTitles] = React.useState(load)
  const [draft, setDraft] = React.useState("")
  React.useEffect(() => storage.set(key, JSON.stringify(titles)), [titles])
  const add = () => {
    const title = draft.trim()
    if (!title || titles.includes(title)) return
    setTitles([...titles, title])
    setDraft("")
  }
  return (
    <SafeAreaContainer edges={["left", "right"]}>
      <AppHeader title={t("home.title")} subtitle={t("home.count", { count: titles.length })} />
      <View className="flex-row gap-2 p-4">
        <Input
          className="flex-1"
          aria-label={t("home.field")}
          placeholder={t("home.field")}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          returnKeyType="done"
        />
        <Button onPress={add} disabled={!draft.trim()}>
          <Text>{t("home.add")}</Text>
        </Button>
      </View>
      <FlatList
        data={titles}
        keyExtractor={(title) => title}
        ListEmptyComponent={
          <Text className="text-muted-foreground p-6 text-center">{t("home.emptyHelp")}</Text>
        }
        renderItem={({ item }) => (
          <View className="border-border min-h-12 flex-row items-center justify-between border-b px-4">
            <Text className="flex-1">{item}</Text>
            <IconButton
              icon={Trash2Icon}
              label={t("home.remove", { title: item })}
              onPress={() => setTitles(titles.filter((v) => v !== item))}
            />
          </View>
        )}
      />
    </SafeAreaContainer>
  )
}
