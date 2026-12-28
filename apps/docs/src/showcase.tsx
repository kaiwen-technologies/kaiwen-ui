import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Calendar,
  Checkbox,
  cn,
  Field,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  KaiwenLogo,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Slider,
  Switch,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
  Kbd,
  KbdGroup,
} from "@kaiwen-ui/web"
import { AgentTree, ApprovalRequest, PromptComposer } from "@kaiwen-ui/web/ai"
import { Waveform } from "@kaiwen-ui/web/audio"
import { useText, type AgentNode } from "@kaiwen-ui/core"
import {
  ArrowRightIcon,
  BellIcon,
  BoldIcon,
  FileTextIcon,
  FolderIcon,
  ItalicIcon,
  LinkIcon,
  PlayIcon,
  PauseIcon,
  SearchIcon,
  SettingsIcon,
  UnderlineIcon,
  UsersIcon,
} from "lucide-react"
import * as React from "react"

const WeekChart = React.lazy(() => import("./home-chart.tsx"))
const levels = Array.from(
  { length: 64 },
  (_, i) => 0.18 + 0.7 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.17)),
)

function Tile({
  title,
  note,
  action,
  className,
  children,
}: {
  title?: string
  note?: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={cn("bg-card mb-4 break-inside-avoid rounded-xl border p-4", className)}>
      {title && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-medium">{title}</h3>
            {note && <p className="text-muted-foreground mt-0.5 text-xs">{note}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

function Basics() {
  const x = useText()
  return (
    <Tile>
      <div className="flex flex-wrap gap-2">
        <Button>
          {x(["Continue", "Devam et"])}
          <ArrowRightIcon />
        </Button>
        <Button variant="secondary">{x(["Save", "Kaydet"])}</Button>
        <Button variant="outline">{x(["Cancel", "Vazgeç"])}</Button>
      </div>
      <InputGroup className="mt-4">
        <InputGroupInput
          aria-label={x(["Search notes", "Notlarda ara"])}
          placeholder={x(["Search notes", "Notlarda ara"])}
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>
      <Textarea
        className="mt-3"
        aria-label={x(["Message", "Mesaj"])}
        placeholder={x(["Write a message", "Bir mesaj yazın"])}
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          <Badge>{x(["New", "Yeni"])}</Badge>
          <Badge variant="secondary">{x(["Draft", "Taslak"])}</Badge>
          <Badge variant="outline">2.4</Badge>
        </div>
        <ToggleGroup
          type="multiple"
          size="sm"
          defaultValue={["bold"]}
          aria-label={x(["Text style", "Metin biçimi"])}
        >
          <ToggleGroupItem value="bold" aria-label={x(["Bold", "Kalın"])}>
            <BoldIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label={x(["Italic", "İtalik"])}>
            <ItalicIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label={x(["Underline", "Altı çizili"])}>
            <UnderlineIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </Tile>
  )
}
function Week() {
  const x = useText()
  return (
    <Tile
      title={x(["This week", "Bu hafta"])}
      note={x(["28.1 hours of focus time", "28,1 saat odaklanma"])}
      action={<Badge variant="secondary">+12%</Badge>}
    >
      <React.Suspense fallback={<Skeleton className="h-40" />}>
        <WeekChart />
      </React.Suspense>
    </Tile>
  )
}
function NewProject() {
  const x = useText()
  return (
    <Tile
      title={x(["New project", "Yeni proje"])}
      note={x(["You can change all of this later.", "Hepsini sonra değiştirebilirsiniz."])}
    >
      <div className="grid gap-4">
        <Field>
          <FieldLabel htmlFor="show-name">{x(["Name", "Ad"])}</FieldLabel>
          <Input id="show-name" defaultValue="Atlas" />
        </Field>
        <Field>
          <FieldLabel htmlFor="show-kind">{x(["Template", "Şablon"])}</FieldLabel>
          <Select defaultValue="notes">
            <SelectTrigger id="show-kind" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="notes">{x(["Notes", "Notlar"])}</SelectItem>
              <SelectItem value="board">{x(["Board", "Pano"])}</SelectItem>
              <SelectItem value="empty">{x(["Empty", "Boş"])}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <RadioGroup defaultValue="team" aria-label={x(["Visibility", "Görünürlük"])} className="gap-2.5">
          {(
            [
              ["me", x(["Only me", "Yalnızca ben"])],
              ["team", x(["Everyone in the team", "Takımdaki herkes"])],
            ] as const
          ).map(([id, label]) => (
            <Label key={id} className="font-normal">
              <RadioGroupItem value={id} />
              {label}
            </Label>
          ))}
        </RadioGroup>
        <Button className="w-full">{x(["Create project", "Projeyi oluştur"])}</Button>
      </div>
    </Tile>
  )
}
function Voice() {
  const x = useText()
  const [playing, setPlaying] = React.useState(false)
  return (
    <Tile title={x(["Interview, part 2", "Görüşme, 2. bölüm"])} note="12 Mar, 13:45">
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          aria-label={playing ? x(["Pause", "Duraklat"]) : x(["Play", "Oynat"])}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </Button>
        <Waveform data={levels} height={40} className="min-w-0 flex-1" />
        <span className="text-muted-foreground text-xs tabular-nums">2:14</span>
      </div>
      <p className="text-muted-foreground mt-3 border-t pt-3 text-xs leading-5">
        <span className="text-foreground font-medium">Ada </span>
        {x([
          "We ship on Thursday, the notes go out in the morning.",
          "Perşembe yayınlıyoruz, notlar sabah gidiyor.",
        ])}
      </p>
    </Tile>
  )
}
function Agents() {
  const x = useText()
  const [selected, setSelected] = React.useState("tests")
  const agents: AgentNode[] = [
    {
      id: "lead",
      name: x(["Lead", "Yönetici"]),
      status: "running",
      children: [
        { id: "research", name: x(["Research", "Araştırma"]), status: "success" },
        { id: "tests", name: x(["Tests", "Testler"]), status: "running", detail: "3/5" },
        { id: "docs", name: x(["Docs", "Belgeler"]), status: "waiting" },
      ],
    },
  ]
  return (
    <Tile title={x(["Agents", "Ajanlar"])}>
      <AgentTree agents={agents} selected={selected} onSelect={setSelected} className="-mx-1.5" />
    </Tile>
  )
}
function Approval() {
  const x = useText()
  const [decision, setDecision] = React.useState<"approved" | "denied">()
  return (
    <div className="mb-4 break-inside-avoid">
      <ApprovalRequest
        className="bg-card rounded-xl"
        title={x(["Edit README.md", "README.md düzenlensin"])}
        description={x([
          "The Docs agent wants to change 12 lines.",
          "Belgeler ajanı 12 satırı değiştirmek istiyor.",
        ])}
        decision={decision}
        onApprove={() => setDecision("approved")}
        onDeny={() => setDecision("denied")}
      />
    </div>
  )
}
function Chat() {
  const x = useText()
  const [sent, setSent] = React.useState<string[]>([])
  return (
    <Tile
      title={x(["Ask about this project", "Bu proje hakkında sorun"])}
      note={x(["Answers use your notes.", "Yanıtlar notlarınızdan gelir."])}
    >
      <div className="mb-3 grid gap-2 text-sm" aria-live="polite">
        <p className="bg-primary text-primary-foreground max-w-[85%] justify-self-end rounded-lg px-3 py-2">
          {x(["When do we ship?", "Ne zaman yayınlıyoruz?"])}
        </p>
        <p className="bg-muted max-w-[85%] justify-self-start rounded-lg px-3 py-2">
          {x(["On Thursday, after the last check.", "Perşembe, son kontrolden sonra."])}
        </p>
        {sent.slice(-2).map((s, i) => (
          <p
            key={i}
            className="bg-primary text-primary-foreground max-w-[85%] justify-self-end rounded-lg px-3 py-2 break-words"
          >
            {s}
          </p>
        ))}
      </div>
      <PromptComposer onSubmit={(text) => setSent((all) => [...all, text])} />
    </Tile>
  )
}
function Settings() {
  const x = useText()
  const [size, setSize] = React.useState([14])
  return (
    <Tile title={x(["Preferences", "Tercihler"])}>
      <div className="grid gap-4">
        {(
          [
            ["sync", x(["Sync over mobile data", "Mobil veriyle eşitle"]), false],
            ["sound", x(["Notification sound", "Bildirim sesi"]), true],
          ] as const
        ).map(([id, label, on]) => (
          <div key={id} className="flex items-center justify-between gap-3">
            <Label htmlFor={`show-${id}`} className="font-normal">
              {label}
            </Label>
            <Switch id={`show-${id}`} defaultChecked={on} />
          </div>
        ))}
        <div className="grid gap-3">
          <div className="flex justify-between">
            {x(["Font size", "Yazı boyutu"])}
            <span className="text-muted-foreground tabular-nums">{size[0]} px</span>
          </div>
          <Slider
            aria-label={x(["Font size", "Yazı boyutu"])}
            value={size}
            onValueChange={setSize}
            min={10}
            max={24}
          />
        </div>
      </div>
    </Tile>
  )
}
function Team() {
  const x = useText()
  return (
    <Tile
      title={x(["Team", "Takım"])}
      action={
        <Button variant="outline" size="sm">
          <LinkIcon />
          {x(["Invite", "Davet et"])}
        </Button>
      }
    >
      <ul className="grid gap-3">
        {[
          ["AA", "Ada Aksoy", x(["Owner", "Sahip"])],
          ["DK", "Deniz Kaya", x(["Editor", "Düzenleyen"])],
          ["ME", "Mert Eren", x(["Reader", "Okuyan"])],
        ].map(([initials, name, role]) => (
          <li key={name} className="flex items-center gap-2.5">
            <Avatar className="size-7">
              <AvatarFallback className="text-2xs">{initials}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1 truncate">{name}</span>
            <span className="text-muted-foreground text-xs">{role}</span>
          </li>
        ))}
      </ul>
    </Tile>
  )
}
function Sections() {
  const x = useText()
  const [active, setActive] = React.useState("notes")
  return (
    <Tile className="p-2">
      <nav aria-label={x(["Example menu", "Örnek menü"])} className="grid gap-0.5">
        {(
          [
            ["notes", FileTextIcon, x(["Notes", "Notlar"]), "24"],
            ["projects", FolderIcon, x(["Projects", "Projeler"]), "4"],
            ["people", UsersIcon, x(["People", "Kişiler"]), ""],
            ["news", BellIcon, x(["Notifications", "Bildirimler"]), "3"],
            ["settings", SettingsIcon, x(["Settings", "Ayarlar"]), ""],
          ] as const
        ).map(([id, Icon, label, count]) => (
          <Button
            key={id}
            variant="ghost"
            aria-current={active === id ? "page" : undefined}
            onClick={() => setActive(id)}
            className="aria-[current]:bg-surface-selected justify-start px-2.5 font-normal"
          >
            <Icon className="text-muted-foreground" />
            {label}
            <span className="text-muted-foreground ms-auto text-xs tabular-nums">{count}</span>
          </Button>
        ))}
      </nav>
    </Tile>
  )
}
function Storage() {
  const x = useText()
  return (
    <Tile title={x(["Storage", "Depolama"])} note={x(["18.2 of 25 GB used", "25 GB'ın 18,2 GB'ı dolu"])}>
      <Progress value={73} aria-label={x(["Storage used", "Kullanılan depolama"])} />
      <ul className="mt-4 grid gap-2 text-xs">
        {[
          [x(["Recordings", "Kayıtlar"]), "11.4 GB"],
          [x(["Attachments", "Ekler"]), "5.1 GB"],
          [x(["Notes", "Notlar"]), "1.7 GB"],
        ].map(([label, size]) => (
          <li key={label} className="flex justify-between">
            <span className="text-muted-foreground">{label}</span>
            <span className="tabular-nums">{size}</span>
          </li>
        ))}
      </ul>
    </Tile>
  )
}
function Day() {
  const x = useText()
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 2, 12))
  return (
    <Tile className="flex flex-col items-center p-3">
      <Calendar
        className="bg-transparent"
        mode="single"
        selected={date}
        onSelect={setDate}
        defaultMonth={new Date(2026, 2)}
      />
      <Label className="mt-1 w-full border-t px-1 pt-3 font-normal">
        <Checkbox defaultChecked />
        {x(["Remind me a day before", "Bir gün önce hatırlat"])}
      </Label>
    </Tile>
  )
}
function SignIn() {
  const x = useText()
  return (
    <Tile className="text-center">
      <KaiwenLogo aria-hidden className="mx-auto mt-2 h-8" />
      <h3 className="mt-4 font-medium">{x(["Welcome back", "Tekrar hoş geldiniz"])}</h3>
      <p className="text-muted-foreground mt-1 text-xs">
        {x(["Sign in to open your workspace.", "Çalışma alanınızı açmak için giriş yapın."])}
      </p>
      <div className="mt-4 grid gap-2.5">
        <Input
          type="email"
          autoComplete="off"
          aria-label={x(["Email", "E-posta"])}
          placeholder={x(["name@example.com", "ad@example.com"])}
        />
        <Button>{x(["Send a link", "Bağlantı gönder"])}</Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          {x(["Use a passkey", "Geçiş anahtarı kullan"])}
        </Button>
      </div>
    </Tile>
  )
}

function Keys() {
  const x = useText()
  return (
    <Tile title={x(["Shortcuts", "Kısayollar"])}>
      <ul className="grid gap-2.5">
        {(
          [
            [x(["Search", "Ara"]), ["Ctrl", "K"]],
            [x(["New note", "Yeni not"]), ["Ctrl", "N"]],
            [x(["Record", "Kayda başla"]), ["Ctrl", "Shift", "R"]],
          ] as const
        ).map(([label, keys]) => (
          <li key={label} className="flex items-center justify-between gap-3">
            {label}
            <KbdGroup>
              {keys.map((k) => (
                <Kbd key={k}>{k}</Kbd>
              ))}
            </KbdGroup>
          </li>
        ))}
      </ul>
    </Tile>
  )
}
function Files() {
  const x = useText()
  return (
    <Tile title={x(["Upload", "Yükleme"])} note={x(["2 of 3 files done", "3 dosyadan 2'si bitti"])}>
      <ul className="grid gap-3">
        {(
          [
            ["report.pdf", 100],
            ["interview.wav", 62],
            ["header.png", 100],
          ] as const
        ).map(([name, value]) => (
          <li key={name}>
            <div className="mb-1.5 flex justify-between gap-3 text-xs">
              <span className="truncate">{name}</span>
              <span className="text-muted-foreground tabular-nums">{value}%</span>
            </div>
            <Progress value={value} aria-label={name} />
          </li>
        ))}
      </ul>
    </Tile>
  )
}

/** Working components on the home page. Nothing leaves the page. */
export const Showcase = () => (
  <div className="gap-4 text-sm sm:columns-2 lg:columns-3 xl:columns-4">
    <Basics />
    <Sections />
    <Agents />
    <Keys />
    <Week />
    <Chat />
    <NewProject />
    <Voice />
    <Storage />
    <Day />
    <Approval />
    <Settings />
    <Team />
    <SignIn />
    <Files />
  </div>
)
