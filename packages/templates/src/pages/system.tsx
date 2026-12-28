"use client"

import { Button, Checkbox, Spinner, Text } from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import { PropertyGrid } from "@kaiwen-ui/desktop"
import {
  BugIcon,
  CloudOffIcon,
  FolderOpenIcon,
  LockIcon,
  SearchXIcon,
  ServerCrashIcon,
  UnplugIcon,
  WrenchIcon,
} from "lucide-react"
import * as React from "react"
import { PermissionSettings, type PermissionState } from "../blocks/settings.tsx"
import {
  DownloadQueue,
  ErrorRecoveryPanel,
  NotificationCenter,
  UpdatePanel,
  type AppNotification,
  type Transfer,
} from "../blocks/system.tsx"
import { DashboardLayout, FloatingWindowLayout, Main } from "../layouts.tsx"
import { minutesAgo, NOW, wait } from "../data.ts"
import { useText, type L } from "../text.ts"
import { demoDownload } from "./settings.tsx"

export interface StatusSpec {
  icon: React.ReactNode
  code?: string
  title: L
  description: L
  primary: L
  /** Resolves to false when the problem remains. */ run?: () => Promise<boolean>
  still?: L
  secondary?: L
  extra?: React.ReactNode
}
/** One quiet screen for everything that blocks the app. The primary action can check again and report the result. */
export function StatusPage({
  spec,
  onPrimary,
  onSecondary,
}: {
  spec: StatusSpec
  onPrimary?: () => void
  onSecondary?: () => void
}) {
  const x = useText()
  const [state, setState] = React.useState<"idle" | "busy" | "failed" | "ok">("idle")
  const go = async () => {
    if (!spec.run) return onPrimary?.()
    setState("busy")
    const ok = await spec.run().catch(() => false)
    setState(ok ? "ok" : "failed")
    if (ok) onPrimary?.()
  }
  return (
    <Main className="flex size-full flex-col items-center justify-center overflow-auto p-6 text-center">
      <span className="text-muted-foreground [&_svg]:size-7">{spec.icon}</span>
      {spec.code && <p className="text-muted-foreground mt-3 font-mono text-xs">{spec.code}</p>}
      <Text variant="title" className="mt-2">
        {x(spec.title)}
      </Text>
      <p className="text-muted-foreground mt-1.5 max-w-md text-pretty">{x(spec.description)}</p>
      {spec.extra}
      <div className="mt-5 flex gap-2">
        <Button disabled={state === "busy"} onClick={() => void go()}>
          {state === "busy" && <Spinner />}
          {x(spec.primary)}
        </Button>
        {spec.secondary && (
          <Button variant="outline" onClick={onSecondary}>
            {x(spec.secondary)}
          </Button>
        )}
      </div>
      <p role="status" className="text-muted-foreground mt-3 min-h-5 text-sm">
        {state === "failed" && x(spec.still ?? ["Still not working.", "Hâlâ çalışmıyor."])}
        {state === "ok" && x(["Working again.", "Yeniden çalışıyor."])}
      </p>
    </Main>
  )
}
const online = async () => {
  await wait(500)
  return navigator.onLine
}
const failing = async () => {
  await wait(700)
  return false
}
export const statusPages = {
  "offline-screen": {
    icon: <CloudOffIcon />,
    title: ["You are offline", "Çevrimdışısınız"],
    description: [
      "Files on this device still open. Changes sync when you reconnect.",
      "Bu cihazdaki dosyalar açılmaya devam eder. Bağlanınca değişiklikler eşitlenir.",
    ],
    primary: ["Check again", "Yeniden denetle"],
    run: online,
    secondary: ["Work offline", "Çevrimdışı çalış"],
  },
  "connection-error": {
    icon: <UnplugIcon />,
    title: ["Cannot reach the server", "Sunucuya ulaşılamıyor"],
    description: [
      "Your connection works, but the server does not answer.",
      "Bağlantınız çalışıyor ama sunucu yanıt vermiyor.",
    ],
    primary: ["Try again", "Yeniden dene"],
    run: failing,
    still: ["No answer yet. We keep trying every minute.", "Henüz yanıt yok. Her dakika yeniden deniyoruz."],
    secondary: ["Connection settings", "Bağlantı ayarları"],
  },
  "maintenance-screen": {
    icon: <WrenchIcon />,
    title: ["Down for maintenance", "Bakım çalışması var"],
    description: [
      "Expected back at 15:00. Local files are not affected.",
      "15:00'te dönmesi bekleniyor. Yerel dosyalar etkilenmez.",
    ],
    primary: ["Check again", "Yeniden denetle"],
    run: failing,
    still: ["Maintenance is still running.", "Bakım hâlâ sürüyor."],
  },
  "empty-workspace": {
    icon: <FolderOpenIcon />,
    title: ["Open a folder to begin", "Başlamak için bir klasör açın"],
    description: ["Your files stay where they are.", "Dosyalarınız olduğu yerde kalır."],
    primary: ["Open folder", "Klasör aç"],
    secondary: ["Create a workspace", "Çalışma alanı oluştur"],
  },
  "404-page": {
    icon: <SearchXIcon />,
    code: "404",
    title: ["Page not found", "Sayfa bulunamadı"],
    description: [
      "The address may be mistyped, or the page was moved.",
      "Adres yanlış yazılmış ya da sayfa taşınmış olabilir.",
    ],
    primary: ["Go to home", "Ana sayfaya git"],
    secondary: ["Search", "Ara"],
  },
  "403-page": {
    icon: <LockIcon />,
    code: "403",
    title: ["You cannot open this page", "Bu sayfayı açamazsınız"],
    description: [
      "Your account does not have permission. The owner can grant it.",
      "Hesabınızın izni yok. Sahibi izin verebilir.",
    ],
    primary: ["Request access", "Erişim iste"],
    secondary: ["Switch account", "Hesap değiştir"],
  },
  "500-page": {
    icon: <ServerCrashIcon />,
    code: "500",
    title: ["Something broke on our side", "Bizim tarafımızda bir sorun oluştu"],
    description: [
      "Your work is saved. Try again in a moment.",
      "Çalışmanız kayıtlı. Birazdan yeniden deneyin.",
    ],
    primary: ["Try again", "Yeniden dene"],
    run: failing,
    secondary: ["Go to home", "Ana sayfaya git"],
  },
} satisfies Record<string, StatusSpec>

export function UpdateCenterPage() {
  const x = useText()
  const [version, setVersion] = React.useState("2.3.1")
  const { date } = useLocale()
  return (
    <DashboardLayout
      className="mx-auto max-w-2xl"
      title={x(["Updates", "Güncellemeler"])}
      description={`${x(["Last checked", "Son denetim"])}: ${date(NOW, { timeStyle: "short" })}`}
    >
      {version === "2.3.1" ? (
        <UpdatePanel
          update={{
            version: "2.4.0",
            current: version,
            bytes: 48_200_000,
            notes: [
              ["Faster search", "Daha hızlı arama"],
              ["Fewer interruptions while recording", "Kayıt sırasında daha az kesinti"],
            ],
          }}
          download={demoDownload}
          onRestart={() => setVersion("2.4.0")}
        />
      ) : (
        <p role="status">
          {x(["You have the latest version, 2.4.0.", "En son sürümü kullanıyorsunuz: 2.4.0."])}
        </p>
      )}
    </DashboardLayout>
  )
}
export function DownloadManagerPage() {
  const x = useText()
  const [list, setList] = React.useState<Transfer[]>([
    { id: "1", name: "local-vision.gguf", bytes: 6_200_000_000, received: 2_700_000_000, state: "active" },
    { id: "2", name: "interviews.zip", bytes: 410_000_000, received: 0, state: "queued" },
    { id: "3", name: "Kaiwen-2.4.0.exe", bytes: 48_200_000, received: 48_200_000, state: "done" },
    { id: "4", name: "dataset.tar", bytes: 980_000_000, received: 120_000_000, state: "error" },
  ])
  const running = list.some((t) => t.state === "active")
  React.useEffect(() => {
    if (!running) return
    const timer = setInterval(
      () =>
        setList((l) =>
          l.map((t) => {
            if (t.state !== "active") return t
            const received = Math.min(t.bytes, t.received + t.bytes * 0.02)
            return { ...t, received, state: received === t.bytes ? "done" : "active" }
          }),
        ),
      500,
    )
    return () => clearInterval(timer)
  }, [running])
  return (
    <DashboardLayout
      className="mx-auto max-w-2xl"
      title={x(["Downloads", "İndirilenler"])}
      actions={
        <Button
          size="sm"
          variant="outline"
          disabled={!list.some((t) => t.state === "done")}
          onClick={() => setList(list.filter((t) => t.state !== "done"))}
        >
          {x(["Clear finished", "Bitenleri temizle"])}
        </Button>
      }
    >
      <DownloadQueue
        transfers={list}
        onAction={(id, a) =>
          setList(
            a === "cancel" || a === "remove"
              ? list.filter((t) => t.id !== id)
              : list.map((t) => (t.id === id ? { ...t, state: a === "pause" ? "paused" : "active" } : t)),
          )
        }
      />
    </DashboardLayout>
  )
}
export function NotificationCenterPage() {
  const x = useText()
  const [items, setItems] = React.useState<AppNotification[]>([
    {
      id: "1",
      title: ["Test runner needs approval", "Test runner onay bekliyor"],
      body: ["It wants to run pnpm test recorder", "pnpm test recorder çalıştırmak istiyor"],
      at: minutesAgo(1),
      tone: "warning",
    },
    { id: "2", title: ["Version 2.4.0 is available", "2.4.0 sürümü hazır"], at: minutesAgo(80) },
    {
      id: "3",
      title: ["Upload failed", "Yükleme başarısız"],
      body: ["interview-05.wav, connection lost", "interview-05.wav, bağlantı koptu"],
      at: minutesAgo(300),
      tone: "error",
    },
    { id: "4", title: ["Backup complete", "Yedekleme tamamlandı"], at: minutesAgo(1500), read: true },
  ])
  return (
    <DashboardLayout className="mx-auto max-w-2xl" title={x(["Notifications", "Bildirimler"])}>
      <NotificationCenter items={items} onItemsChange={setItems} now={NOW} />
    </DashboardLayout>
  )
}
export function PermissionManagerPage() {
  const x = useText()
  const [p, set] = React.useState<{ id: string; label: L; description: L; state: PermissionState }[]>([
    {
      id: "mic",
      label: ["Microphone", "Mikrofon"],
      description: ["Used by Recorder and Voice chat", "Kaydedici ve Sesli sohbet kullanır"],
      state: "granted",
    },
    {
      id: "folder",
      label: ["Documents folder", "Belgeler klasörü"],
      description: ["Used by your workspace", "Çalışma alanınız kullanır"],
      state: "granted",
    },
    {
      id: "screen",
      label: ["Screen recording", "Ekran kaydı"],
      description: ["Not used yet", "Henüz kullanılmadı"],
      state: "ask",
    },
    {
      id: "notify",
      label: ["Notifications", "Bildirimler"],
      description: ["Blocked in system settings", "Sistem ayarlarında engellenmiş"],
      state: "denied",
    },
  ])
  return (
    <DashboardLayout className="mx-auto max-w-2xl" title={x(["Permissions", "İzinler"])}>
      <PermissionSettings
        permissions={p}
        onChange={(id, state) => set(p.map((i) => (i.id === id ? { ...i, state } : i)))}
      />
    </DashboardLayout>
  )
}
export function RecoveryCenterPage() {
  const x = useText()
  const { relativeTime } = useLocale()
  const [files, setFiles] = React.useState([
    { id: "1", name: "Release plan.md", at: minutesAgo(4) },
    { id: "2", name: "Untitled recording.wav", at: minutesAgo(9) },
  ])
  const [note, setNote] = React.useState("")
  const done = (id: string, text: L) => {
    setNote(`${files.find((f) => f.id === id)!.name}: ${x(text)}`)
    setFiles(files.filter((f) => f.id !== id))
  }
  return (
    <DashboardLayout
      className="mx-auto max-w-2xl"
      title={x(["Recover your work", "Çalışmanızı kurtarın"])}
      description={x([
        "The app closed unexpectedly. These files had unsaved changes.",
        "Uygulama beklenmedik biçimde kapandı. Bu dosyalarda kaydedilmemiş değişiklikler vardı.",
      ])}
    >
      <ul className="divide-separator divide-y border-y">
        {files.map((f) => (
          <li key={f.id} className="flex flex-wrap items-center gap-2 py-3">
            <span className="min-w-0 flex-1 basis-48">
              <span className="block truncate text-sm font-medium">{f.name}</span>
              <span className="text-muted-foreground text-xs">{relativeTime(f.at, NOW)}</span>
            </span>
            <Button size="sm" onClick={() => done(f.id, ["restored", "geri yüklendi"])}>
              {x(["Restore", "Geri yükle"])}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => done(f.id, ["saved version kept", "kayıtlı sürüm korundu"])}
            >
              {x(["Keep saved version", "Kayıtlı sürümü koru"])}
            </Button>
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm">
        {note}
      </p>
      {!files.length && (
        <Text variant="subheading" as="p">
          {x(["Nothing left to recover.", "Kurtarılacak bir şey kalmadı."])}
        </Text>
      )}
    </DashboardLayout>
  )
}
export function CrashReportPage() {
  const x = useText()
  const [send, setSend] = React.useState(false)
  const [sent, setSent] = React.useState(false)
  const id = React.useId()
  return (
    <div className="flex size-full items-center justify-center overflow-auto p-4">
      <FloatingWindowLayout
        title={
          <>
            <BugIcon className="size-4" />
            {x(["The app stopped", "Uygulama durdu"])}
          </>
        }
        footer={
          <>
            <Button variant="outline" size="sm" disabled={!send || sent} onClick={() => setSent(true)}>
              {x(["Send report", "Raporu gönder"])}
            </Button>
            <Button size="sm">{x(["Restart", "Yeniden başlat"])}</Button>
          </>
        }
      >
        <ErrorRecoveryPanel
          title={["Recorder closed unexpectedly", "Kaydedici beklenmedik biçimde kapandı"]}
          description={[
            "Your recording was saved up to the last second.",
            "Kaydınız son saniyeye kadar saklandı.",
          ]}
          details={
            "TypeError: stream is null\n  at Recorder.stop (recorder.ts:18)\n  at onDisconnect (devices.ts:42)"
          }
        />
        <label htmlFor={id} className="mt-4 flex items-start gap-2 text-sm">
          <Checkbox id={id} checked={send} onCheckedChange={(v) => setSend(v === true)} />
          {x([
            "Include the technical details above. File contents are never included.",
            "Yukarıdaki teknik ayrıntıları ekle. Dosya içerikleri asla eklenmez.",
          ])}
        </label>
        <p role="status" className="text-success mt-2 text-xs">
          {sent && x(["Report sent. Thank you.", "Rapor gönderildi. Teşekkürler."])}
        </p>
      </FloatingWindowLayout>
    </div>
  )
}
export function AboutWindowPage() {
  const x = useText()
  return (
    <div className="flex size-full items-center justify-center p-4">
      <FloatingWindowLayout className="max-w-xs" title={x(["About", "Hakkında"])}>
        <div className="mb-4 text-center">
          <Text variant="heading" as="h1">
            Kaiwen
          </Text>
          <p className="text-muted-foreground text-xs">{x(["Version 2.3.1", "Sürüm 2.3.1"])}</p>
        </div>
        <PropertyGrid
          rows={[
            { id: "b", label: x(["Build", "Derleme"]), value: "1842" },
            { id: "l", label: x(["License", "Lisans"]), value: "MIT" },
          ]}
        />
      </FloatingWindowLayout>
    </div>
  )
}
export const pages = {
  "update-center": UpdateCenterPage,
  "download-manager": DownloadManagerPage,
  "notification-center": NotificationCenterPage,
  "permission-manager": PermissionManagerPage,
  "recovery-center": RecoveryCenterPage,
  "crash-report": CrashReportPage,
  "about-window": AboutWindowPage,
  ...Object.fromEntries(
    Object.entries(statusPages).map(([id, spec]) => [id, () => <StatusPage spec={spec as StatusSpec} />]),
  ),
}
