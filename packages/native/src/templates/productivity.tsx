import { useLocale, useText, type L } from "@kaiwen-ui/core"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FileIcon,
  FolderIcon,
  ListChecksIcon,
  NotebookPenIcon,
  PlusIcon,
  TrashIcon,
} from "lucide-react-native"
import * as React from "react"
import { FlatList, Pressable, View } from "react-native"
import { SegmentedControl } from "../mobile/forms.tsx"
import { ListItem, SwipeableRow } from "../mobile/lists.tsx"
import { FilePicker } from "../mobile/media.tsx"
import { FloatingActionButton, IconButton } from "../mobile/navigation.tsx"
import { useToast } from "../mobile/overlays.tsx"
import { useIsRTL } from "../theme.tsx"
import { Checkbox } from "../ui/checkbox.tsx"
import { Input } from "../ui/input.tsx"
import { Text } from "../ui/text.tsx"
import { Textarea } from "../ui/textarea.tsx"
import { minutesAgo, NOW } from "./data.ts"
import { EmptyState } from "./home.tsx"
import { MasterDetailLayout, StackNavigationLayout, StandardScreen } from "./layouts.tsx"

export function TaskManagerScreen() {
  const x = useText()
  const toast = useToast()
  const [tasks, setTasks] = React.useState([
    { id: "1", title: x(["Check the audio on two phones", "Sesi iki telefonda dene"]), done: false },
    { id: "2", title: x(["Write release notes", "Sürüm notlarını yaz"]), done: false },
    { id: "3", title: x(["Book the review", "İncelemeyi planla"]), done: true },
  ])
  const [filter, setFilter] = React.useState("open")
  const [draft, setDraft] = React.useState("")
  const add = () => {
    if (!draft.trim()) return
    setTasks([{ id: `t${tasks.length}${draft}`, title: draft.trim(), done: false }, ...tasks])
    setDraft("")
  }
  const remove = (id: string) => {
    const before = tasks
    setTasks(tasks.filter((t) => t.id !== id))
    toast({
      title: x(["Task deleted", "Görev silindi"]),
      action: { label: x(["Undo", "Geri al"]), onPress: () => setTasks(before) },
    })
  }
  const shown = tasks.filter((t) => filter === "all" || (filter === "done") === t.done)
  return (
    <StandardScreen
      title={x(["Tasks", "Görevler"])}
      scroll={false}
      footer={
        <View className="flex-row items-center gap-2 border-t border-border p-3">
          <Input
            className="flex-1"
            aria-label={x(["New task", "Yeni görev"])}
            placeholder={x(["New task", "Yeni görev"])}
            value={draft}
            onChangeText={setDraft}
            returnKeyType="done"
            onSubmitEditing={add}
          />
          <IconButton
            icon={PlusIcon}
            label={x(["Add task", "Görev ekle"])}
            disabled={!draft.trim()}
            onPress={add}
          />
        </View>
      }
    >
      <View className="p-4 pb-2">
        <SegmentedControl
          label={x(["Filter", "Süz"])}
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: "open", label: x(["Open", "Açık"]) },
            { value: "done", label: x(["Done", "Biten"]) },
            { value: "all", label: x(["All", "Tümü"]) },
          ]}
        />
      </View>
      {shown.length ? (
        <FlatList
          data={shown}
          keyExtractor={(t) => t.id}
          renderItem={({ item: t }) => (
            <SwipeableRow
              actions={[
                {
                  id: "delete",
                  label: x(["Delete", "Sil"]),
                  icon: TrashIcon,
                  destructive: true,
                  onPress: () => remove(t.id),
                },
              ]}
            >
              <View className="min-h-12 flex-row items-center gap-3 px-4">
                <Checkbox
                  aria-label={t.title}
                  checked={t.done}
                  onCheckedChange={(done) => setTasks(tasks.map((o) => (o.id === t.id ? { ...o, done } : o)))}
                />
                <Text className={t.done ? "flex-1 text-muted-foreground line-through" : "flex-1"}>
                  {t.title}
                </Text>
              </View>
            </SwipeableRow>
          )}
        />
      ) : (
        <EmptyState icon={ListChecksIcon} title={x(["Nothing here", "Burada bir şey yok"])} />
      )}
    </StandardScreen>
  )
}
export function NotesScreen() {
  const x = useText()
  const { relativeTime } = useLocale()
  const [notes, setNotes] = React.useState([
    {
      id: "1",
      title: x(["Release checklist", "Yayın listesi"]),
      body: x(["Test on Android and iOS.", "Android ve iOS'ta dene."]),
      at: minutesAgo(12),
    },
    {
      id: "2",
      title: x(["Interview notes", "Görüşme notları"]),
      body: x(["They search before they browse.", "Gezinmeden önce arıyorlar."]),
      at: minutesAgo(1500),
    },
  ])
  const [open, setOpen] = React.useState<string>()
  const note = notes.find((n) => n.id === open)
  const patch = (p: Partial<(typeof notes)[number]>) =>
    setNotes(notes.map((n) => (n.id === open ? { ...n, ...p, at: NOW } : n)))
  const create = () => {
    const id = `n${notes.length}`
    setNotes([{ id, title: "", body: "", at: NOW }, ...notes])
    setOpen(id)
  }
  const untitled = x(["Untitled", "Başlıksız"])
  return (
    <MasterDetailLayout
      title={x(["Notes", "Notlar"])}
      detailTitle={note?.title || untitled}
      showDetail={!!note}
      onBack={() => setOpen(undefined)}
      list={
        <View className="flex-1">
          <FlatList
            data={notes}
            keyExtractor={(n) => n.id}
            renderItem={({ item: n }) => (
              <ListItem
                title={n.title || untitled}
                description={`${relativeTime(n.at, NOW)}  ${n.body}`}
                aria-selected={n.id === open}
                onPress={() => setOpen(n.id)}
              />
            )}
          />
          <FloatingActionButton icon={PlusIcon} label={x(["New note", "Yeni not"])} onPress={create} />
        </View>
      }
      detail={
        note ? (
          <View className="flex-1 gap-3 p-4">
            <Input
              aria-label={x(["Title", "Başlık"])}
              placeholder={untitled}
              value={note.title}
              onChangeText={(title) => patch({ title })}
            />
            <Textarea
              aria-label={x(["Note", "Not"])}
              className="flex-1"
              value={note.body}
              onChangeText={(body) => patch({ body })}
            />
          </View>
        ) : (
          <EmptyState icon={NotebookPenIcon} title={x(["Choose a note", "Bir not seçin"])} />
        )
      }
    />
  )
}
type Entry = { id: string; name: string; bytes?: number }
const folders: Record<string, { name: L; entries: Entry[] }> = {
  root: {
    name: ["Files", "Dosyalar"],
    entries: [
      { id: "audio", name: "Audio" },
      { id: "docs", name: "Docs" },
      { id: "readme", name: "README.md", bytes: 4_100 },
    ],
  },
  audio: {
    name: ["Audio", "Ses"],
    entries: [
      { id: "standup", name: "standup.wav", bytes: 2_900_000 },
      { id: "interview", name: "interview.wav", bytes: 29_000_000 },
    ],
  },
  docs: { name: ["Docs", "Belgeler"], entries: [] },
}
export function FileBrowserScreen() {
  const x = useText()
  const { fileSize } = useLocale()
  const [added, setAdded] = React.useState<Record<string, Entry[]>>({})
  return (
    <StackNavigationLayout
      initial="root"
      screens={Object.entries(folders).map(([id, f]) => ({
        id,
        title: x(f.name),
        render: (push) => {
          const entries = [...f.entries, ...(added[id] ?? [])]
          return (
            <>
              {entries.length ? (
                <FlatList
                  className="flex-1"
                  data={entries}
                  keyExtractor={(e) => e.id}
                  renderItem={({ item: e }) => {
                    const folder = !!folders[e.id]
                    return (
                      <ListItem
                        icon={folder ? FolderIcon : FileIcon}
                        title={folder ? x(folders[e.id]!.name) : e.name}
                        description={e.bytes ? fileSize(e.bytes) : undefined}
                        disclosure={folder}
                        onPress={() => folder && push(e.id)}
                      />
                    )
                  }}
                />
              ) : (
                <EmptyState icon={FolderIcon} title={x(["This folder is empty", "Bu klasör boş"])} />
              )}
              <View className="border-t border-border p-3">
                <FilePicker
                  label={x(["Add a file", "Dosya ekle"])}
                  pick={async () => [
                    { uri: "demo://file", name: `upload-${entries.length + 1}.txt`, size: 1200 },
                  ]}
                  onPick={(files) =>
                    setAdded({
                      ...added,
                      [id]: [
                        ...(added[id] ?? []),
                        ...files.map((file) => ({ id: file.name, name: file.name, bytes: file.size })),
                      ],
                    })
                  }
                />
              </View>
            </>
          )
        },
      }))}
    />
  )
}
const events: Record<number, L[]> = {
  3: [["Design review", "Tasarım incelemesi"]],
  12: [
    ["Standup", "Günlük toplantı"],
    ["Release", "Yayın"],
  ],
  19: [["Interview", "Görüşme"]],
}
export function CalendarScreen() {
  const x = useText()
  const { date, locale } = useLocale()
  const rtl = useIsRTL()
  const [month, setMonth] = React.useState(2)
  const [day, setDay] = React.useState(12)
  const year = 2026
  const first = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) =>
    i >= first && i < first + days ? i - first + 1 : 0,
  )
  const at = (d: number) => Date.UTC(year, month, d, 12)
  const move = (n: number) => {
    setMonth(Math.max(0, Math.min(11, month + n)))
    setDay(1)
  }
  const list = month === 2 ? (events[day] ?? []) : []
  return (
    <StandardScreen
      title={date(at(1), { month: "long", year: "numeric" })}
      actions={
        <>
          <IconButton
            icon={rtl ? ChevronRightIcon : ChevronLeftIcon}
            label={x(["Previous month", "Önceki ay"])}
            disabled={month === 0}
            onPress={() => move(-1)}
          />
          <IconButton
            icon={rtl ? ChevronLeftIcon : ChevronRightIcon}
            label={x(["Next month", "Sonraki ay"])}
            disabled={month === 11}
            onPress={() => move(1)}
          />
        </>
      }
    >
      <View>
        <View className="flex-row">
          {Array.from({ length: 7 }, (_, i) => (
            <Text key={i} className="flex-1 pb-1 text-center text-xs text-muted-foreground">
              {new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(
                Date.UTC(2026, 2, 2 + i),
              )}
            </Text>
          ))}
        </View>
        {Array.from({ length: cells.length / 7 }, (_, w) => (
          <View key={w} className="flex-row">
            {cells.slice(w * 7, w * 7 + 7).map((d, i) =>
              d ? (
                <Pressable
                  key={i}
                  role="button"
                  aria-label={date(at(d), { dateStyle: "full" })}
                  aria-selected={d === day}
                  onPress={() => setDay(d)}
                  className="h-11 flex-1 items-center justify-center"
                >
                  <View
                    className={
                      d === day
                        ? "size-9 items-center justify-center rounded-full bg-primary"
                        : "size-9 items-center justify-center"
                    }
                  >
                    <Text className={d === day ? "text-sm text-primary-foreground" : "text-sm"}>{d}</Text>
                    {month === 2 && events[d] && (
                      <View
                        className={
                          d === day
                            ? "size-1 rounded-full bg-primary-foreground"
                            : "size-1 rounded-full bg-brand"
                        }
                      />
                    )}
                  </View>
                </Pressable>
              ) : (
                <View key={i} className="h-11 flex-1" />
              ),
            )}
          </View>
        ))}
      </View>
      <View className="gap-1">
        <Text role="heading" aria-level="2" className="text-sm font-medium">
          {date(at(day), { dateStyle: "long" })}
        </Text>
        {list.length ? (
          list.map((e) => <ListItem key={e[0]} title={x(e)} className="px-0" />)
        ) : (
          <Text className="py-3 text-sm text-muted-foreground">{x(["No events", "Etkinlik yok"])}</Text>
        )}
      </View>
    </StandardScreen>
  )
}
