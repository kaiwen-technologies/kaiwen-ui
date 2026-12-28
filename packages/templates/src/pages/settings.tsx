"use client"

import { Alert, AlertDescription, Button } from "@kaiwen-ui/web"
import { useLocale, type PreferenceStorage } from "@kaiwen-ui/core"
import { usePersistentState } from "@kaiwen-ui/desktop"
import {
  AccessibilityIcon,
  ArchiveIcon,
  ArchiveRestoreIcon,
  BellIcon,
  BotIcon,
  BrainIcon,
  CloudIcon,
  CodeIcon,
  DownloadIcon,
  FlaskConicalIcon,
  GlobeIcon,
  HardDriveIcon,
  InfoIcon,
  KeyboardIcon,
  LaptopIcon,
  LockIcon,
  MicIcon,
  NetworkIcon,
  PaletteIcon,
  PuzzleIcon,
  ScaleIcon,
  SettingsIcon,
  ShieldIcon,
  SlidersHorizontalIcon,
  UserIcon,
  WaypointsIcon,
} from "lucide-react"
import * as React from "react"
import { AudioSettings } from "../blocks/audio.tsx"
import { EmptyStatePanel } from "../blocks/data.tsx"
import { ApiKeyForm, PasswordForm, ProfileForm } from "../blocks/forms.tsx"
import {
  LanguageSettings,
  ManagedItem,
  NotificationSettings,
  PermissionSettings,
  searchSettings,
  SettingsGroup,
  SettingsList,
  SettingsNavigation,
  SettingsSearch,
  SettingsSection,
  ShortcutSettings,
  ThemeSettings,
  type PermissionState,
  type SettingsPageSpec,
  type SettingValue,
  type ShortcutSpec,
} from "../blocks/settings.tsx"
import { UpdatePanel } from "../blocks/system.tsx"
import { SettingsWindowLayout } from "../layouts.tsx"
import { minutesAgo, models, people, wait } from "../data.ts"
import { useText, type L } from "../text.ts"

const later = () => wait(500)
/** A removable list with optional add form; sessions, keys and extensions share it. */
function List({
  initial,
  icon,
  removeLabel,
  form,
}: {
  initial: { id: string; title: string; description: string | L; badge?: L; fixed?: boolean }[]
  icon: React.ReactNode
  removeLabel: L
  form?: (add: (title: string, description: string) => void) => React.ReactNode
}) {
  const x = useText()
  const [items, setItems] = React.useState(initial)
  return (
    <>
      <SettingsGroup>
        {items.map((i) => (
          <div key={i.id} className="[&_svg]:text-muted-foreground [&_svg]:size-4">
            <ManagedItem
              icon={icon}
              title={i.title}
              description={x(i.description)}
              badge={i.badge && x(i.badge)}
            >
              {!i.fixed && (
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={`${x(removeLabel)}: ${i.title}`}
                  onClick={() => setItems(items.filter((o) => o.id !== i.id))}
                >
                  {x(removeLabel)}
                </Button>
              )}
            </ManagedItem>
          </div>
        ))}
      </SettingsGroup>
      {!items.length && <EmptyStatePanel title={["Nothing here yet", "Henüz bir şey yok"]} />}
      {form && (
        <div className="mt-6 max-w-md">
          {form((title, description) =>
            setItems([...items, { id: `${title}-${items.length}`, title, description }]),
          )}
        </div>
      )}
    </>
  )
}
function Providers() {
  return (
    <List
      icon={<CloudIcon />}
      removeLabel={["Remove", "Kaldır"]}
      initial={[
        {
          id: "l",
          title: "Local runtime",
          description: "http://localhost:11434",
          badge: ["Default", "Varsayılan"],
          fixed: true,
        },
        { id: "h", title: "Example Cloud", description: ["Key ending in 7f2a", "7f2a ile biten anahtar"] },
      ]}
      form={(add) => (
        <ApiKeyForm
          providers={[
            { value: "Example Cloud", label: "Example Cloud" },
            { value: "Example Edge", label: "Example Edge" },
          ]}
          onSubmit={(v) => add(String(v.provider), `•••• ${String(v.key).slice(-4)}`)}
        />
      )}
    />
  )
}
function Notifications() {
  const [value, set] = React.useState<Record<string, boolean>>({
    "agent.app": true,
    "agent.push": true,
    "mention.app": true,
    "update.app": true,
  })
  return (
    <NotificationSettings
      value={value}
      onChange={(k, on) => set({ ...value, [k]: on })}
      channels={[
        { id: "app", label: ["In app", "Uygulama"] },
        { id: "push", label: ["Desktop", "Masaüstü"] },
        { id: "mail", label: ["Email", "E-posta"] },
      ]}
      topics={[
        { id: "agent", label: ["Agents waiting for you", "Yanıtınızı bekleyen ajanlar"] },
        { id: "mention", label: ["Mentions", "Bahsetmeler"] },
        {
          id: "update",
          label: ["Updates", "Güncellemeler"],
          description: ["New versions and release notes", "Yeni sürümler ve sürüm notları"],
        },
      ]}
    />
  )
}
function Shortcuts() {
  const [list, set] = React.useState<ShortcutSpec[]>([
    { id: "palette", label: ["Command palette", "Komut paleti"], keys: "Ctrl+K" },
    { id: "new", label: ["New note", "Yeni not"], keys: "Ctrl+N" },
    { id: "search", label: ["Search everything", "Her yerde ara"], keys: "Ctrl+Shift+F" },
    { id: "sidebar", label: ["Toggle sidebar", "Kenar çubuğunu aç/kapat"], keys: "Ctrl+B" },
    { id: "record", label: ["Start recording", "Kaydı başlat"], keys: "Ctrl+Alt+R" },
    { id: "settings", label: ["Settings", "Ayarlar"], keys: "Ctrl+," },
  ])
  return (
    <ShortcutSettings
      shortcuts={list}
      onChange={(id, keys) => set(list.map((s) => (s.id === id ? { ...s, keys } : s)))}
    />
  )
}
function Privacy() {
  const [p, set] = React.useState<{ id: string; label: L; description: L; state: PermissionState }[]>([
    {
      id: "mic",
      label: ["Microphone", "Mikrofon"],
      description: ["Recording and dictation", "Kayıt ve dikte"],
      state: "ask",
    },
    {
      id: "files",
      label: ["Files", "Dosyalar"],
      description: ["Folders you open as workspaces", "Çalışma alanı olarak açtığınız klasörler"],
      state: "granted",
    },
    {
      id: "net",
      label: ["Network for agents", "Ajanlar için ağ"],
      description: ["Lets agents open web pages", "Ajanların web sayfası açmasına izin verir"],
      state: "denied",
    },
  ])
  return (
    <PermissionSettings
      permissions={p}
      onChange={(id, state) => set(p.map((i) => (i.id === id ? { ...i, state } : i)))}
    />
  )
}
function Devices() {
  const [d, set] = React.useState<{ input?: string; output?: string }>({})
  return (
    <AudioSettings
      {...d}
      onInputChange={(input) => set({ ...d, input })}
      onOutputChange={(output) => set({ ...d, output })}
    />
  )
}
/** Simulated download used by update previews. */
export const demoDownload = async (onProgress: (f: number) => void, signal: AbortSignal) => {
  for (let i = 1; i <= 20; i++) {
    await wait(90, signal)
    onProgress(i / 20)
  }
}
function Updates() {
  const x = useText()
  const [restarted, setRestarted] = React.useState(false)
  return (
    <div className="mt-6">
      {restarted ? (
        <Alert>
          <AlertDescription>
            {x(["Your app would restart now.", "Uygulamanız şimdi yeniden başlardı."])}
          </AlertDescription>
        </Alert>
      ) : (
        <UpdatePanel
          update={{
            version: "2.4.0",
            current: "2.3.1",
            bytes: 48_200_000,
            notes: [
              ["Faster search in large workspaces", "Büyük çalışma alanlarında daha hızlı arama"],
              ["Recorder keeps its level after sleep", "Kaydedici uyku sonrasında düzeyini koruyor"],
            ],
          }}
          download={demoDownload}
          onRestart={() => setRestarted(true)}
        />
      )}
    </div>
  )
}
function Saved({ children }: { children: (saved: () => void) => React.ReactNode }) {
  const x = useText()
  const [n, setN] = React.useState(0)
  return (
    <div className="mt-6 max-w-md">
      {children(() => setN((v) => v + 1))}
      <p role="status" className="text-success mt-2 text-xs">
        {n > 0 && x(["Saved", "Kaydedildi"])}
      </p>
    </div>
  )
}

const G = {
  app: ["App", "Uygulama"],
  account: ["Account", "Hesap"],
  ai: ["AI and audio", "Yapay zekâ ve ses"],
  data: ["Data and network", "Veri ve ağ"],
  more: ["More", "Diğer"],
} satisfies Record<string, L>
const auto: L = ["Automatic", "Otomatik"]
export const settingsPages: SettingsPageSpec[] = [
  {
    id: "general",
    title: ["General", "Genel"],
    icon: <SettingsIcon />,
    group: G.app,
    groups: [
      {
        settings: [
          {
            id: "startup",
            type: "select",
            label: ["When the app opens", "Uygulama açıldığında"],
            value: "last",
            options: [
              { value: "last", label: ["Continue where I left off", "Kaldığım yerden devam et"] },
              { value: "empty", label: ["Start empty", "Boş başla"] },
            ],
          },
          {
            id: "login",
            type: "switch",
            label: ["Open at sign-in", "Oturum açılışında başlat"],
            value: false,
          },
          {
            id: "tray",
            type: "switch",
            label: ["Keep running in the tray", "Bildirim alanında çalışmayı sürdür"],
            description: [
              "Recordings and agents continue when the window is closed.",
              "Pencere kapansa da kayıtlar ve ajanlar sürer.",
            ],
            value: true,
          },
          { id: "spell", type: "switch", label: ["Check spelling", "Yazım denetimi"], value: true },
        ],
      },
    ],
  },
  {
    id: "appearance",
    title: ["Appearance", "Görünüm"],
    icon: <PaletteIcon />,
    group: G.app,
    content: <ThemeSettings />,
    groups: [
      {
        title: ["Editor", "Düzenleyici"],
        settings: [
          {
            id: "readable",
            type: "switch",
            label: ["Readable line length", "Okunabilir satır uzunluğu"],
            value: true,
          },
          { id: "lineNumbers", type: "switch", label: ["Line numbers", "Satır numaraları"], value: false },
          {
            id: "editorSize",
            type: "slider",
            label: ["Editor text size", "Düzenleyici yazı boyutu"],
            value: 15,
            min: 12,
            max: 24,
            unit: " px",
          },
        ],
      },
    ],
  },
  {
    id: "language",
    title: ["Language and region", "Dil ve bölge"],
    icon: <GlobeIcon />,
    group: G.app,
    content: <LanguageSettings />,
    groups: [
      {
        settings: [
          {
            id: "week",
            type: "select",
            label: ["Week starts on", "Haftanın ilk günü"],
            value: "auto",
            options: [
              { value: "auto", label: auto },
              { value: "mon", label: ["Monday", "Pazartesi"] },
              { value: "sun", label: ["Sunday", "Pazar"] },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "shortcuts",
    title: ["Keyboard shortcuts", "Klavye kısayolları"],
    icon: <KeyboardIcon />,
    group: G.app,
    content: <Shortcuts />,
  },
  {
    id: "accessibility",
    title: ["Accessibility", "Erişilebilirlik"],
    icon: <AccessibilityIcon />,
    group: G.app,
    groups: [
      {
        settings: [
          {
            id: "announce",
            type: "switch",
            label: ["Announce agent progress", "Ajan ilerlemesini seslendir"],
            description: [
              "Reads status changes to screen readers.",
              "Durum değişikliklerini ekran okuyucuya bildirir.",
            ],
            value: true,
          },
          {
            id: "captions",
            type: "switch",
            label: ["Always show captions", "Altyazıları her zaman göster"],
            value: false,
          },
          {
            id: "focus",
            type: "switch",
            label: ["Thicker focus outline", "Kalın odak çerçevesi"],
            value: false,
          },
          {
            id: "delay",
            type: "slider",
            label: ["Tooltip delay", "İpucu gecikmesi"],
            value: 400,
            min: 0,
            max: 1500,
            step: 100,
            unit: " ms",
          },
        ],
      },
    ],
  },
  {
    id: "notifications",
    title: ["Notifications", "Bildirimler"],
    icon: <BellIcon />,
    group: G.app,
    content: <Notifications />,
    groups: [
      {
        settings: [
          {
            id: "quiet",
            type: "switch",
            label: ["Quiet hours", "Sessiz saatler"],
            description: ["No sounds from 22:00 to 08:00.", "22:00–08:00 arası ses çıkmaz."],
            value: true,
          },
        ],
      },
    ],
  },
  {
    id: "profile",
    title: ["Profile", "Profil"],
    icon: <UserIcon />,
    group: G.account,
    content: (
      <Saved>
        {(saved) => (
          <ProfileForm
            values={{ name: people[0].name, email: people[0].email, bio: "" }}
            onSubmit={async () => {
              await later()
              saved()
            }}
          />
        )}
      </Saved>
    ),
  },
  {
    id: "account",
    title: ["Account", "Hesap"],
    icon: <UserIcon />,
    group: G.account,
    groups: [
      {
        settings: [
          { id: "email", type: "info", label: ["Email", "E-posta"], value: people[0].email },
          { id: "plan", type: "info", label: ["Plan", "Plan"], value: ["Personal", "Kişisel"] },
          {
            id: "export",
            type: "action",
            label: ["Export account data", "Hesap verilerini dışa aktar"],
            action: ["Request export", "Dışa aktarma iste"],
            run: later,
            done: ["Requested", "İstendi"],
          },
          {
            id: "delete",
            type: "action",
            label: ["Delete account", "Hesabı sil"],
            description: ["You are asked to confirm by email first.", "Önce e-postayla onayınız istenir."],
            action: ["Delete…", "Sil…"],
            destructive: true,
            run: later,
            done: ["Confirmation email sent", "Onay e-postası gönderildi"],
          },
        ],
      },
    ],
  },
  {
    id: "security",
    title: ["Security", "Güvenlik"],
    icon: <LockIcon />,
    group: G.account,
    content: (
      <Saved>
        {(saved) => (
          <PasswordForm
            onSubmit={async () => {
              await later()
              saved()
            }}
          />
        )}
      </Saved>
    ),
    groups: [
      {
        settings: [
          { id: "2fa", type: "switch", label: ["Two-step sign-in", "İki adımlı giriş"], value: true },
          {
            id: "lock",
            type: "select",
            label: ["Lock after", "Kilitleme süresi"],
            value: "15",
            options: [
              { value: "5", label: ["5 minutes", "5 dakika"] },
              { value: "15", label: ["15 minutes", "15 dakika"] },
              { value: "never", label: ["Never", "Hiçbir zaman"] },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "sessions",
    title: ["Sessions", "Oturumlar"],
    icon: <LaptopIcon />,
    group: G.account,
    content: (
      <List
        icon={<LaptopIcon />}
        removeLabel={["Sign out", "Oturumu kapat"]}
        initial={[
          {
            id: "1",
            title: "Windows · Desktop app",
            description: "Istanbul",
            badge: ["This device", "Bu cihaz"],
            fixed: true,
          },
          { id: "2", title: "iPhone · Mobile app", description: ["Active 2 hours ago", "2 saat önce etkin"] },
          { id: "3", title: "Linux · Firefox", description: ["Active 9 days ago", "9 gün önce etkin"] },
        ]}
      />
    ),
  },
  {
    id: "privacy",
    title: ["Privacy", "Gizlilik"],
    icon: <ShieldIcon />,
    group: G.account,
    content: <Privacy />,
    groups: [
      {
        settings: [
          {
            id: "crash",
            type: "switch",
            label: ["Send crash reports", "Çökme raporu gönder"],
            description: [
              "Never includes the content of your files.",
              "Dosyalarınızın içeriğini asla içermez.",
            ],
            value: false,
          },
        ],
      },
    ],
  },
  {
    id: "audio-devices",
    title: ["Audio devices", "Ses aygıtları"],
    icon: <MicIcon />,
    group: G.ai,
    content: <Devices />,
    groups: [
      {
        settings: [
          {
            id: "noise",
            type: "switch",
            label: ["Reduce background noise", "Arka plan gürültüsünü azalt"],
            value: true,
          },
          {
            id: "gain",
            type: "slider",
            label: ["Input level", "Giriş düzeyi"],
            value: 70,
            min: 0,
            max: 100,
            unit: "%",
          },
        ],
      },
    ],
  },
  {
    id: "ai-providers",
    title: ["AI providers", "Yapay zekâ sağlayıcıları"],
    icon: <CloudIcon />,
    group: G.ai,
    content: <Providers />,
  },
  {
    id: "ai-models",
    title: ["AI models", "Yapay zekâ modelleri"],
    icon: <BrainIcon />,
    group: G.ai,
    groups: [
      {
        settings: [
          {
            id: "chat",
            type: "select",
            label: ["Chat model", "Sohbet modeli"],
            value: "local-large",
            options: models.map((m) => ({ value: m.id, label: m.name })),
          },
          {
            id: "quick",
            type: "select",
            label: ["Quick tasks", "Hızlı görevler"],
            value: "local-small",
            options: models.map((m) => ({ value: m.id, label: m.name })),
          },
          {
            id: "temp",
            type: "slider",
            label: ["Temperature", "Sıcaklık"],
            value: 0.7,
            min: 0,
            max: 2,
            step: 0.1,
          },
          {
            id: "keep",
            type: "switch",
            label: ["Keep local model loaded", "Yerel modeli bellekte tut"],
            value: true,
          },
        ],
      },
    ],
  },
  {
    id: "agents",
    title: ["Agents", "Ajanlar"],
    icon: <BotIcon />,
    group: G.ai,
    groups: [
      {
        settings: [
          {
            id: "approve",
            type: "segments",
            label: ["Ask before", "Şunlardan önce sor"],
            value: "write",
            options: [
              { value: "all", label: ["Every tool", "Her araç"] },
              { value: "write", label: ["Changes", "Değişiklikler"] },
              { value: "never", label: ["Never", "Hiçbiri"] },
            ],
          },
          {
            id: "parallel",
            type: "slider",
            label: ["Agents at the same time", "Aynı anda çalışan ajan"],
            value: 3,
            min: 1,
            max: 8,
          },
          {
            id: "limit",
            type: "select",
            label: ["Stop a run after", "Çalışmayı durdurma süresi"],
            value: "30",
            options: [
              { value: "10", label: ["10 minutes", "10 dakika"] },
              { value: "30", label: ["30 minutes", "30 dakika"] },
              { value: "120", label: ["2 hours", "2 saat"] },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "network",
    title: ["Network", "Ağ"],
    icon: <NetworkIcon />,
    group: G.data,
    groups: [
      {
        settings: [
          { id: "offline", type: "switch", label: ["Work offline", "Çevrimdışı çalış"], value: false },
          {
            id: "metered",
            type: "switch",
            label: ["Pause downloads on metered networks", "Sınırlı ağlarda indirmeyi duraklat"],
            value: true,
          },
          {
            id: "test",
            type: "action",
            label: ["Connection", "Bağlantı"],
            action: ["Test", "Sına"],
            run: later,
            done: ["Connected", "Bağlı"],
          },
        ],
      },
    ],
  },
  {
    id: "proxy",
    title: ["Proxy", "Vekil sunucu"],
    icon: <WaypointsIcon />,
    group: G.data,
    groups: [
      {
        settings: [
          {
            id: "mode",
            type: "segments",
            label: ["Proxy", "Vekil sunucu"],
            value: "system",
            options: [
              { value: "system", label: ["System", "Sistem"] },
              { value: "manual", label: ["Manual", "Elle"] },
              { value: "off", label: ["Off", "Kapalı"] },
            ],
          },
          {
            id: "host",
            type: "text",
            label: ["Server", "Sunucu"],
            value: "",
            placeholder: "proxy.example.com:8080",
            inputMode: "url",
          },
          {
            id: "bypass",
            type: "text",
            label: ["Do not use for", "Şunlar için kullanma"],
            value: "localhost, *.internal",
          },
        ],
      },
    ],
  },
  {
    id: "storage",
    title: ["Storage", "Depolama"],
    icon: <HardDriveIcon />,
    group: G.data,
    groups: [
      {
        settings: [
          {
            id: "folder",
            type: "text",
            label: ["Workspace folder", "Çalışma alanı klasörü"],
            value: "~/Documents/Kaiwen",
          },
          { id: "used", type: "info", label: ["Used", "Kullanılan"], value: "3.4 GB" },
          {
            id: "trash",
            type: "select",
            label: ["Empty trash after", "Çöpü boşaltma süresi"],
            value: "30",
            options: [
              { value: "7", label: ["7 days", "7 gün"] },
              { value: "30", label: ["30 days", "30 gün"] },
              { value: "never", label: ["Never", "Hiçbir zaman"] },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "cache",
    title: ["Cache", "Önbellek"],
    icon: <HardDriveIcon />,
    group: G.data,
    groups: [
      {
        settings: [
          {
            id: "size",
            type: "slider",
            label: ["Largest cache size", "En büyük önbellek"],
            value: 2,
            min: 1,
            max: 20,
            unit: " GB",
          },
          {
            id: "thumbs",
            type: "action",
            label: ["Thumbnails · 214 MB", "Küçük resimler · 214 MB"],
            action: ["Clear", "Temizle"],
            run: later,
            done: ["Cleared", "Temizlendi"],
          },
          {
            id: "models",
            type: "action",
            label: ["Unused model files · 4.1 GB", "Kullanılmayan model dosyaları · 4,1 GB"],
            description: ["They are downloaded again when needed.", "Gerektiğinde yeniden indirilir."],
            action: ["Clear", "Temizle"],
            run: later,
            done: ["Cleared", "Temizlendi"],
          },
        ],
      },
    ],
  },
  {
    id: "backup",
    title: ["Backup", "Yedekleme"],
    icon: <ArchiveIcon />,
    group: G.data,
    groups: [
      {
        settings: [
          { id: "auto", type: "switch", label: ["Back up automatically", "Otomatik yedekle"], value: true },
          {
            id: "every",
            type: "select",
            label: ["How often", "Sıklık"],
            value: "day",
            options: [
              { value: "hour", label: ["Every hour", "Saatte bir"] },
              { value: "day", label: ["Every day", "Günde bir"] },
              { value: "week", label: ["Every week", "Haftada bir"] },
            ],
          },
          {
            id: "now",
            type: "action",
            label: ["Back up now", "Şimdi yedekle"],
            action: ["Start", "Başlat"],
            run: () => wait(900),
            done: ["Backup complete", "Yedekleme tamamlandı"],
          },
        ],
      },
    ],
  },
  {
    id: "restore",
    title: ["Restore", "Geri yükleme"],
    icon: <ArchiveRestoreIcon />,
    group: G.data,
    content: <Restore />,
  },
  {
    id: "extensions",
    title: ["Extensions", "Eklentiler"],
    icon: <PuzzleIcon />,
    group: G.more,
    content: (
      <List
        icon={<PuzzleIcon />}
        removeLabel={["Uninstall", "Kaldır"]}
        initial={[
          {
            id: "1",
            title: "Outline Plus",
            description: ["Collapsible outline for long documents", "Uzun belgeler için katlanır anahat"],
            badge: ["Update", "Güncelleme"],
          },
          {
            id: "2",
            title: "Mermaid Preview",
            description: ["Shows diagrams next to the text", "Diyagramları metnin yanında gösterir"],
          },
        ]}
      />
    ),
    groups: [
      {
        settings: [
          {
            id: "restricted",
            type: "switch",
            label: ["Restricted mode", "Kısıtlı mod"],
            description: ["Turns off all extensions.", "Tüm eklentileri kapatır."],
            value: false,
          },
        ],
      },
    ],
  },
  {
    id: "updates",
    title: ["Updates", "Güncellemeler"],
    icon: <DownloadIcon />,
    group: G.more,
    content: <Updates />,
    groups: [
      {
        settings: [
          {
            id: "channel",
            type: "segments",
            label: ["Channel", "Kanal"],
            value: "stable",
            options: [
              { value: "stable", label: ["Stable", "Kararlı"] },
              { value: "beta", label: "Beta" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "advanced",
    title: ["Advanced", "Gelişmiş"],
    icon: <SlidersHorizontalIcon />,
    group: G.more,
    groups: [
      {
        settings: [
          {
            id: "gpu",
            type: "switch",
            label: ["Hardware acceleration", "Donanım hızlandırma"],
            description: ["Applies after a restart.", "Yeniden başlatınca geçerli olur."],
            value: true,
          },
          {
            id: "log",
            type: "select",
            label: ["Log detail", "Günlük ayrıntısı"],
            value: "info",
            options: [
              { value: "error", label: ["Errors only", "Yalnızca hatalar"] },
              { value: "info", label: ["Normal", "Normal"] },
              { value: "debug", label: ["Everything", "Her şey"] },
            ],
          },
          {
            id: "reset",
            type: "action",
            label: ["Reset all settings", "Tüm ayarları sıfırla"],
            action: ["Reset", "Sıfırla"],
            destructive: true,
            run: later,
            done: ["Settings reset", "Ayarlar sıfırlandı"],
          },
        ],
      },
    ],
  },
  {
    id: "developer",
    title: ["Developer", "Geliştirici"],
    icon: <CodeIcon />,
    group: G.more,
    groups: [
      {
        settings: [
          {
            id: "inspector",
            type: "switch",
            label: ["Show inspector", "Denetleyiciyi göster"],
            value: false,
          },
          { id: "semantic", type: "switch", label: ["Semantic tree", "Semantik ağaç"], value: false },
          {
            id: "port",
            type: "text",
            label: ["Local API port", "Yerel API bağlantı noktası"],
            value: "4317",
            inputMode: "numeric",
          },
        ],
      },
    ],
  },
  {
    id: "experimental",
    title: ["Experimental", "Deneysel"],
    icon: <FlaskConicalIcon />,
    group: G.more,
    description: [
      "These can change or disappear without notice.",
      "Bunlar haber verilmeden değişebilir ya da kalkabilir.",
    ],
    groups: [
      {
        settings: [
          {
            id: "split",
            type: "switch",
            label: ["Split recordings by speaker", "Kayıtları konuşmacıya göre böl"],
            value: false,
          },
          { id: "canvas", type: "switch", label: ["Canvas workspace", "Tuval çalışma alanı"], value: false },
        ],
      },
    ],
  },
  {
    id: "about",
    title: ["About", "Hakkında"],
    icon: <InfoIcon />,
    group: G.more,
    groups: [
      {
        settings: [
          { id: "version", type: "info", label: ["Version", "Sürüm"], value: "2.3.1" },
          { id: "runtime", type: "info", label: ["Interface", "Arayüz"], value: "Kaiwen UI" },
          {
            id: "check",
            type: "action",
            label: ["Updates", "Güncellemeler"],
            action: ["Check", "Denetle"],
            run: later,
            done: ["Version 2.4.0 is available", "2.4.0 sürümü hazır"],
          },
        ],
      },
    ],
  },
  {
    id: "license",
    title: ["Licenses", "Lisanslar"],
    icon: <ScaleIcon />,
    group: G.more,
    content: <Licenses />,
  },
]
function Restore() {
  const x = useText()
  const { date } = useLocale()
  const [restored, setRestored] = React.useState<number>()
  return (
    <>
      <SettingsGroup>
        {[60, 1500, 2940].map((m) => (
          <ManagedItem
            key={m}
            title={date(minutesAgo(m), { dateStyle: "long", timeStyle: "short" })}
            description={x(["1,204 files · 3.1 GB", "1.204 dosya · 3,1 GB"])}
          >
            <Button size="sm" variant="outline" onClick={() => setRestored(m)}>
              {x(["Restore", "Geri yükle"])}
            </Button>
          </ManagedItem>
        ))}
      </SettingsGroup>
      <p role="status" className="mt-3 text-sm">
        {restored !== undefined &&
          x([
            `Restored to a separate folder. Your current files were not replaced.`,
            `Ayrı bir klasöre geri yüklendi. Mevcut dosyalarınız değiştirilmedi.`,
          ])}
      </p>
    </>
  )
}
function Licenses() {
  return (
    <div className="mt-4 divide-y border-y">
      {[
        ["Kaiwen UI", "MIT"],
        ["shadcn/ui", "MIT"],
        ["ElevenLabs UI", "MIT"],
        ["Radix UI", "MIT"],
        ["Lucide", "ISC"],
        ["Inter", "OFL-1.1"],
      ].map(([name, license]) => (
        <div key={name} className="flex justify-between py-2.5">
          <span>{name}</span>
          <span className="text-muted-foreground">{license}</span>
        </div>
      ))}
    </div>
  )
}

/** Searchable settings for any app: pass pages, values and a change handler, or let it persist by itself. */
export function SettingsPage({
  pages = settingsPages,
  initialPage = pages[0]!.id,
  storage,
  onChange,
  title,
}: {
  pages?: SettingsPageSpec[]
  initialPage?: string
  storage?: PreferenceStorage
  onChange?: (page: string, id: string, value: SettingValue) => void
  title?: string
}) {
  const x = useText()
  const { lower } = useLocale()
  const [id, setId] = React.useState(initialPage)
  const [query, setQuery] = React.useState("")
  const [values, setValues] = usePersistentState<Record<string, SettingValue>>("kaiwen-settings", {}, storage)
  const page = pages.find((p) => p.id === id) ?? pages[0]!
  const own = Object.fromEntries(
    Object.entries(values)
      .filter(([k]) => k.startsWith(`${page.id}.`))
      .map(([k, v]) => [k.slice(page.id.length + 1), v]),
  )
  const change = (pageId: string) => (key: string, value: SettingValue) => {
    setValues((v) => ({ ...v, [`${pageId}.${key}`]: value }))
    onChange?.(pageId, key, value)
  }
  const hits = searchSettings(pages, query, x, lower)
  const titles = pages.filter((p) => query && lower(x(p.title)).includes(lower(query)))
  return (
    <SettingsWindowLayout
      title={title ?? x(["Settings", "Ayarlar"])}
      navigation={
        <>
          <SettingsSearch query={query} onQueryChange={setQuery} />
          <SettingsNavigation
            pages={pages}
            value={query ? "" : id}
            onValueChange={(next) => {
              setId(next)
              setQuery("")
            }}
          />
        </>
      }
    >
      {query ? (
        <div>
          <p role="status" className="text-muted-foreground text-xs">
            {x([`${hits.length + titles.length} results`, `${hits.length + titles.length} sonuç`])}
          </p>
          {titles.map((p) => (
            <Button
              key={p.id}
              variant="link"
              className="px-0"
              onClick={() => {
                setId(p.id)
                setQuery("")
              }}
            >
              {x(p.title)}
            </Button>
          ))}
          {[...new Set(hits.map((h) => h.page))].map((p) => (
            <SettingsGroup key={p.id} title={x(p.title)}>
              <SettingsList
                settings={hits.filter((h) => h.page === p).map((h) => h.setting)}
                values={Object.fromEntries(
                  Object.entries(values)
                    .filter(([k]) => k.startsWith(`${p.id}.`))
                    .map(([k, v]) => [k.slice(p.id.length + 1), v]),
                )}
                onChange={change(p.id)}
              />
            </SettingsGroup>
          ))}
        </div>
      ) : (
        <SettingsSection
          key={page.id}
          title={x(page.title)}
          description={page.description && x(page.description)}
        >
          {page.content}
          {page.groups?.map((g, i) => (
            <SettingsGroup key={i} title={g.title && x(g.title)}>
              <SettingsList settings={g.settings} values={own} onChange={change(page.id)} />
            </SettingsGroup>
          ))}
        </SettingsSection>
      )}
    </SettingsWindowLayout>
  )
}
export const pages = Object.fromEntries(
  settingsPages.map((p) => [`settings-${p.id}`, () => <SettingsPage initialPage={p.id} />]),
)
