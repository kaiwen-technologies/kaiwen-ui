import { useLocale, useText, type L } from "@kaiwen-ui/core"
import {
  ActivityIcon,
  BellIcon,
  BotIcon,
  CheckIcon,
  CircleAlertIcon,
  FileTextIcon,
  HomeIcon,
  MessageSquareIcon,
  MicIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  TrashIcon,
  UserIcon,
  WifiOffIcon,
  type LucideIcon,
} from "lucide-react-native"
import * as React from "react"
import { FlatList, View } from "react-native"
import { SegmentedControl } from "../mobile/forms.tsx"
import {
  ListItem,
  PullToRefresh,
  SearchScreen as SearchView,
  SectionList,
  SwipeableRow,
} from "../mobile/lists.tsx"
import { FloatingActionButton, IconButton } from "../mobile/navigation.tsx"
import { ActionSheet, useToast } from "../mobile/overlays.tsx"
import { Button } from "../ui/button.tsx"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card.tsx"
import { Icon } from "../ui/icon.tsx"
import { Skeleton } from "../ui/skeleton.tsx"
import { Text } from "../ui/text.tsx"
import { minutesAgo, NOW, people } from "./data.ts"
import { BottomTabLayout, StandardScreen, TabletAdaptiveLayout } from "./layouts.tsx"

const notes: { id: string; title: L; at: number; icon: LucideIcon }[] = [
  { id: "1", title: ["Release checklist", "Yayın listesi"], at: minutesAgo(12), icon: CheckIcon },
  { id: "2", title: ["Interview notes", "Görüşme notları"], at: minutesAgo(95), icon: FileTextIcon },
  { id: "3", title: ["Standup recording", "Günlük toplantı kaydı"], at: minutesAgo(300), icon: MicIcon },
  { id: "4", title: ["Build failure", "Derleme hatası"], at: minutesAgo(1500), icon: MessageSquareIcon },
]
export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon
  title: string
  body?: string
  action?: React.ReactNode
}) {
  return (
    <View className="flex-1 items-center justify-center gap-2 p-8">
      <Icon as={icon} className="size-7 text-muted-foreground" />
      <Text role="heading" aria-level="2" className="text-center text-base font-medium">
        {title}
      </Text>
      {body && <Text className="text-center text-sm text-muted-foreground">{body}</Text>}
      {action}
    </View>
  )
}
export function HomeScreen() {
  const x = useText()
  const { relativeTime } = useLocale()
  const [tab, setTab] = React.useState("home")
  const [create, setCreate] = React.useState(false)
  const items = [
    { id: "home", label: x(["Home", "Ana sayfa"]), icon: HomeIcon },
    { id: "chat", label: x(["Chat", "Sohbet"]), icon: MessageSquareIcon, badge: 2 },
    { id: "me", label: x(["Profile", "Profil"]), icon: UserIcon },
  ]
  const title = items.find((i) => i.id === tab)!.label
  return (
    <BottomTabLayout items={items} value={tab} onValueChange={setTab}>
      <StandardScreen
        title={title}
        scroll={false}
        actions={<IconButton icon={SearchIcon} label={x(["Search", "Ara"])} onPress={() => {}} />}
      >
        {tab === "home" ? (
          <FlatList
            data={notes}
            keyExtractor={(n) => n.id}
            renderItem={({ item }) => (
              <ListItem
                title={x(item.title)}
                description={relativeTime(item.at, NOW)}
                icon={item.icon}
                onPress={() => {}}
              />
            )}
          />
        ) : (
          <EmptyState
            icon={tab === "chat" ? MessageSquareIcon : UserIcon}
            title={title}
            body={x(["Connect this tab to your own screen.", "Bu sekmeyi kendi ekranınıza bağlayın."])}
          />
        )}
        {tab === "home" && (
          <FloatingActionButton
            icon={PlusIcon}
            label={x(["Create", "Oluştur"])}
            onPress={() => setCreate(true)}
          />
        )}
        <ActionSheet
          open={create}
          onOpenChange={setCreate}
          title={x(["Create", "Oluştur"])}
          actions={[
            { id: "note", label: x(["Note", "Not"]), icon: FileTextIcon, onPress: () => {} },
            { id: "record", label: x(["Recording", "Kayıt"]), icon: MicIcon, onPress: () => {} },
          ]}
        />
      </StandardScreen>
    </BottomTabLayout>
  )
}
const ranges = { week: [18, 31, 24, 39, 28, 12, 9], month: [96, 120, 88, 142] }
export function DashboardScreen() {
  const x = useText()
  const { number, percent } = useLocale()
  const [range, setRange] = React.useState<keyof typeof ranges>("week")
  const [tab, setTab] = React.useState("overview")
  const data = ranges[range]
  const total = data.reduce((a, b) => a + b, 0)
  return (
    <TabletAdaptiveLayout
      value={tab}
      onValueChange={setTab}
      items={[
        { id: "overview", label: x(["Overview", "Genel bakış"]), icon: ActivityIcon },
        { id: "agents", label: x(["Agents", "Ajanlar"]), icon: BotIcon },
      ]}
    >
      <StandardScreen title={tab === "overview" ? x(["Overview", "Genel bakış"]) : x(["Agents", "Ajanlar"])}>
        <SegmentedControl
          label={x(["Range", "Aralık"])}
          value={range}
          onValueChange={(v) => setRange(v as keyof typeof ranges)}
          options={[
            { value: "week", label: x(["Week", "Hafta"]) },
            { value: "month", label: x(["Month", "Ay"]) },
          ]}
        />
        <View className="flex-row gap-3">
          {(
            [
              [["Runs", "Çalıştırma"], number(total)],
              [["Success", "Başarı"], percent(0.94)],
            ] as [L, string][]
          ).map(([label, value]) => (
            <View key={value} className="flex-1 rounded-lg border border-border p-3">
              <Text className="text-xs text-muted-foreground">{x(label)}</Text>
              <Text className="text-2xl font-semibold">{value}</Text>
            </View>
          ))}
        </View>
        <Card>
          <CardHeader>
            <CardTitle>{x(["Runs per period", "Döneme göre çalıştırma"])}</CardTitle>
          </CardHeader>
          <CardContent>
            <View
              role="img"
              aria-label={data.map((v) => number(v)).join(", ")}
              className="h-32 flex-row items-end gap-2"
            >
              {data.map((v, i) => (
                <View
                  key={i}
                  className="flex-1 rounded-sm bg-chart-1"
                  style={{ height: `${(v / Math.max(...data)) * 100}%` }}
                />
              ))}
            </View>
          </CardContent>
        </Card>
      </StandardScreen>
    </TabletAdaptiveLayout>
  )
}
export function SearchScreen() {
  const x = useText()
  const { relativeTime } = useLocale()
  return (
    <StandardScreen title={x(["Search", "Ara"])} scroll={false}>
      <SearchView
        items={notes}
        getText={(n) => x(n.title)}
        keyExtractor={(n) => n.id}
        onCancel={() => {}}
        placeholder={x(["Search notes and chats", "Not ve sohbetlerde ara"])}
        renderItem={(n) => (
          <ListItem
            title={x(n.title)}
            description={relativeTime(n.at, NOW)}
            icon={n.icon}
            onPress={() => {}}
          />
        )}
      />
    </StandardScreen>
  )
}
const initialNotices = [
  { id: "1", title: ["Build finished", "Derleme bitti"], at: minutesAgo(4), icon: CheckIcon, read: false },
  {
    id: "2",
    title: ["An agent waits for approval", "Bir ajan onay bekliyor"],
    at: minutesAgo(22),
    icon: BotIcon,
    read: false,
  },
  {
    id: "3",
    title: ["Storage is almost full", "Depolama dolmak üzere"],
    at: minutesAgo(1700),
    icon: CircleAlertIcon,
    read: true,
  },
] as { id: string; title: L; at: number; icon: LucideIcon; read: boolean }[]
export function NotificationsScreen() {
  const x = useText()
  const { relativeTime } = useLocale()
  const toast = useToast()
  const [items, setItems] = React.useState(initialNotices)
  const remove = (id: string) => {
    const before = items
    setItems(items.filter((i) => i.id !== id))
    toast({
      title: x(["Notification removed", "Bildirim kaldırıldı"]),
      action: { label: x(["Undo", "Geri al"]), onPress: () => setItems(before) },
    })
  }
  return (
    <StandardScreen
      title={x(["Notifications", "Bildirimler"])}
      scroll={false}
      actions={
        <IconButton
          icon={CheckIcon}
          label={x(["Mark all as read", "Tümünü okundu işaretle"])}
          onPress={() => setItems(items.map((i) => ({ ...i, read: true })))}
        />
      }
    >
      {items.length ? (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          renderItem={({ item: i }) => (
            <SwipeableRow
              actions={[
                {
                  id: "delete",
                  label: x(["Delete", "Sil"]),
                  icon: TrashIcon,
                  destructive: true,
                  onPress: () => remove(i.id),
                },
              ]}
            >
              <ListItem
                title={x(i.title)}
                description={relativeTime(i.at, NOW)}
                icon={i.icon}
                trailing={
                  i.read ? undefined : (
                    <Text className="text-xs font-medium text-brand">{x(["New", "Yeni"])}</Text>
                  )
                }
                onPress={() => setItems(items.map((o) => (o.id === i.id ? { ...o, read: true } : o)))}
              />
            </SwipeableRow>
          )}
        />
      ) : (
        <EmptyState icon={BellIcon} title={x(["No notifications", "Bildirim yok"])} />
      )}
    </StandardScreen>
  )
}
export function ActivityFeedScreen() {
  const x = useText()
  const { relativeTime } = useLocale()
  const [extra, setExtra] = React.useState(0)
  const verbs: L[] = [
    ["edited Release checklist", "Yayın listesi'ni düzenledi"],
    ["commented on Interview notes", "Görüşme notları'na yorum yaptı"],
    ["finished a recording", "bir kaydı bitirdi"],
  ]
  const rows = Array.from({ length: 12 + extra }, (_, i) => ({
    id: String(i),
    who: people[i % people.length]!,
    what: verbs[i % verbs.length]!,
    at: minutesAgo(6 + i * 170),
  }))
  return (
    <StandardScreen title={x(["Activity", "Etkinlik"])} scroll={false}>
      <PullToRefresh
        data={rows}
        keyExtractor={(r) => r.id}
        onRefresh={async () => {
          await new Promise((r) => setTimeout(r, 500))
          setExtra((n) => n + 1)
        }}
        renderItem={({ item }) => (
          <ListItem title={`${item.who} ${x(item.what)}`} description={relativeTime(item.at, NOW)} />
        )}
      />
    </StandardScreen>
  )
}
export function OfflineScreen({ reconnect = async () => false }: { reconnect?: () => Promise<boolean> }) {
  const x = useText()
  const [state, setState] = React.useState<"offline" | "checking" | "online">("offline")
  const pending: L[] = [
    ["Release checklist, 2 changes", "Yayın listesi, 2 değişiklik"],
    ["New recording, 4 minutes", "Yeni kayıt, 4 dakika"],
  ]
  const retry = async () => {
    setState("checking")
    setState((await reconnect()) ? "online" : "offline")
  }
  return (
    <StandardScreen title={x(["Sync", "Eşitleme"])} scroll={false}>
      <EmptyState
        icon={state === "online" ? CheckIcon : WifiOffIcon}
        title={
          state === "online"
            ? x(["Back online", "Yeniden çevrimiçi"])
            : x(["You are offline", "Çevrimdışısınız"])
        }
        body={x([
          "Your changes are saved on this device and sync when you reconnect.",
          "Değişiklikleriniz bu cihazda kayıtlı, bağlanınca eşitlenir.",
        ])}
        action={
          <Button
            variant="outline"
            disabled={state === "checking"}
            aria-busy={state === "checking"}
            onPress={() => void retry()}
          >
            <Icon as={RefreshCwIcon} className="size-4" />
            <Text>{x(["Try again", "Yeniden dene"])}</Text>
          </Button>
        }
      />
      <SectionList
        sections={[{ title: x(["Waiting to sync", "Eşitlenmeyi bekleyen"]), data: pending }]}
        keyExtractor={(p) => p[0]}
        renderItem={({ item }) =>
          state === "checking" ? (
            <View aria-hidden className="px-4 py-3">
              <Skeleton className="h-4 w-2/3" />
            </View>
          ) : (
            <ListItem title={x(item)} />
          )
        }
      />
    </StandardScreen>
  )
}
