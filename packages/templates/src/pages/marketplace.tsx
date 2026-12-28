"use client"

import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  ThemeScope,
} from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import { PropertyGrid } from "@kaiwen-ui/desktop"
import { PuzzleIcon, StarIcon } from "lucide-react"
import * as React from "react"
import { FileUploadForm, SchemaForm, SearchForm } from "../blocks/forms.tsx"
import { initials } from "../blocks/navigation.tsx"
import { DashboardLayout } from "../layouts.tsx"
import { minutesAgo, wait } from "../data.ts"
import { useText, type L } from "../text.ts"

interface Listing {
  id: string
  name: string
  author: string
  summary: L
  rating: number
  installs: number
}
const listings: Listing[] = [
  {
    id: "a",
    name: "Outline Plus",
    author: "Northwind",
    summary: ["Collapsible outline for long documents", "Uzun belgeler için katlanır anahat"],
    rating: 4.7,
    installs: 18200,
  },
  {
    id: "b",
    name: "Mermaid Preview",
    author: "Field Tools",
    summary: ["Diagrams next to the text", "Metnin yanında diyagramlar"],
    rating: 4.8,
    installs: 40300,
  },
  {
    id: "c",
    name: "Local Transcriber",
    author: "Quiet Audio",
    summary: ["Speech to text on this device", "Bu cihazda konuşmadan metne"],
    rating: 4.5,
    installs: 15400,
  },
  {
    id: "d",
    name: "Agent Recorder",
    author: "Field Tools",
    summary: ["Replays what an agent did", "Bir ajanın yaptıklarını yeniden oynatır"],
    rating: 4.2,
    installs: 5200,
  },
]
const Rating = ({ value }: { value: number }) => {
  const x = useText()
  const { number } = useLocale()
  return (
    <span className="inline-flex items-center gap-1 tabular-nums">
      <StarIcon aria-hidden className="size-3.5 fill-current" />
      <span className="sr-only">{x(["Rating", "Puan"])}</span>
      {number(value)}
    </span>
  )
}
function ListingList({ items, onOpen }: { items: Listing[]; onOpen: (id: string) => void }) {
  const x = useText()
  const [on, setOn] = React.useState<string[]>([])
  return (
    <ul className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
      {items.map((l) => (
        <li key={l.id} className="flex items-center gap-3 border-b py-3">
          <span className="bg-muted flex size-9 items-center justify-center rounded-md">
            <PuzzleIcon className="text-muted-foreground size-4.5" />
          </span>
          <button
            type="button"
            onClick={() => onOpen(l.id)}
            className="focus-visible:ring-ring min-w-0 flex-1 rounded-sm text-start outline-none focus-visible:ring-2"
          >
            <span className="block truncate text-sm font-medium">{l.name}</span>
            <span className="text-muted-foreground block truncate text-xs">{x(l.summary)}</span>
          </button>
          <span className="text-muted-foreground text-xs">
            <Rating value={l.rating} />
          </span>
          <Button
            size="sm"
            variant={on.includes(l.id) ? "ghost" : "outline"}
            aria-label={`${x(on.includes(l.id) ? ["Uninstall", "Kaldır"] : ["Install", "Yükle"])}: ${l.name}`}
            onClick={() => setOn(on.includes(l.id) ? on.filter((o) => o !== l.id) : [...on, l.id])}
          >
            {x(on.includes(l.id) ? ["Installed", "Yüklü"] : ["Install", "Yükle"])}
          </Button>
        </li>
      ))}
    </ul>
  )
}
export function MarketplaceHomePage() {
  const x = useText()
  const { lower } = useLocale()
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState<string>()
  if (open) return <ProductDetailPage id={open} onBack={() => setOpen(undefined)} />
  const hits = listings.filter((l) => lower(l.name + x(l.summary)).includes(lower(query)))
  return (
    <DashboardLayout title={x(["Extensions and themes", "Eklentiler ve temalar"])}>
      <SearchForm className="max-w-md" value={query} onValueChange={setQuery} />
      {query ? (
        <ListingList items={hits} onOpen={setOpen} />
      ) : (
        <>
          <section>
            <Text variant="subheading" as="h2">
              {x(["Most installed", "En çok yüklenen"])}
            </Text>
            <ListingList
              items={[...listings].sort((a, b) => b.installs - a.installs).slice(0, 2)}
              onOpen={setOpen}
            />
          </section>
          <section>
            <Text variant="subheading" as="h2">
              {x(["New", "Yeni"])}
            </Text>
            <ListingList items={listings.slice(2)} onOpen={setOpen} />
          </section>
        </>
      )}
    </DashboardLayout>
  )
}
export function ProductDetailPage({ id = "a", onBack }: { id?: string; onBack?: () => void }) {
  const x = useText()
  const { number, date } = useLocale()
  const l = listings.find((o) => o.id === id)!
  const [state, setState] = React.useState<"no" | "busy" | "yes">("no")
  return (
    <DashboardLayout
      title={l.name}
      description={`${l.author} · ${x(l.summary)}`}
      actions={
        <>
          {onBack && (
            <Button size="sm" variant="ghost" onClick={onBack}>
              {x(["Back", "Geri"])}
            </Button>
          )}
          <Button
            size="sm"
            variant={state === "yes" ? "outline" : "default"}
            disabled={state === "busy"}
            aria-busy={state === "busy"}
            onClick={async () => {
              if (state === "yes") return setState("no")
              setState("busy")
              await wait(600)
              setState("yes")
            }}
          >
            {x(
              state === "yes"
                ? ["Uninstall", "Kaldır"]
                : state === "busy"
                  ? ["Installing", "Yükleniyor"]
                  : ["Install", "Yükle"],
            )}
          </Button>
        </>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_16rem]">
        <Tabs defaultValue="about">
          <TabsList>
            <TabsTrigger value="about">{x(["About", "Hakkında"])}</TabsTrigger>
            <TabsTrigger value="access">{x(["Permissions", "İzinler"])}</TabsTrigger>
            <TabsTrigger value="reviews">{x(["Reviews", "Yorumlar"])}</TabsTrigger>
          </TabsList>
          <TabsContent value="about">
            <p className="max-w-prose">
              {x([
                "Adds a panel that follows your headings. Collapse a section to read long documents faster. Works with the keyboard.",
                "Başlıklarınızı izleyen bir panel ekler. Uzun belgeleri daha hızlı okumak için bölümleri katlayın. Klavyeyle çalışır.",
              ])}
            </p>
          </TabsContent>
          <TabsContent value="access">
            <ul className="list-disc ps-5">
              <li>{x(["Reads the open document", "Açık belgeyi okur"])}</li>
              <li>{x(["Does not use the network", "Ağı kullanmaz"])}</li>
            </ul>
          </TabsContent>
          <TabsContent value="reviews">
            <ul className="divide-y">
              {(
                [
                  [
                    "Selin",
                    5,
                    ["Exactly what I needed for my thesis.", "Tezim için tam ihtiyacım olan şey."],
                  ],
                  ["Jonas", 4, ["Fast, but I miss drag and drop.", "Hızlı, ama sürükle bırak eksik."]],
                ] as [string, number, L][]
              ).map(([n, r, t]) => (
                <li key={n} className="py-3">
                  <p className="flex gap-2 text-sm font-medium">
                    {n}
                    <Rating value={r} />
                  </p>
                  <p className="text-muted-foreground text-sm">{x(t)}</p>
                </li>
              ))}
            </ul>
          </TabsContent>
        </Tabs>
        <PropertyGrid
          rows={[
            { id: "r", label: x(["Rating", "Puan"]), value: <Rating value={l.rating} /> },
            { id: "i", label: x(["Installs", "Yükleme"]), value: number(l.installs) },
            { id: "v", label: x(["Version", "Sürüm"]), value: "1.5.0" },
            {
              id: "u",
              label: x(["Updated", "Güncelleme"]),
              value: date(minutesAgo(9000), { dateStyle: "medium" }),
            },
          ]}
        />
      </div>
    </DashboardLayout>
  )
}
export function DeveloperProfilePage() {
  const x = useText()
  const [open, setOpen] = React.useState<string>()
  if (open) return <ProductDetailPage id={open} onBack={() => setOpen(undefined)} />
  return (
    <DashboardLayout
      title={
        <span className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{initials("Field Tools")}</AvatarFallback>
          </Avatar>
          Field Tools<Badge variant="secondary">{x(["Verified", "Doğrulanmış"])}</Badge>
        </span>
      }
      description={x([
        "Small tools for people who write and record.",
        "Yazan ve kaydeden kişiler için küçük araçlar.",
      ])}
    >
      <section>
        <Text variant="subheading" as="h2">
          {x(["Extensions", "Eklentiler"])}
        </Text>
        <ListingList items={listings.filter((l) => l.author === "Field Tools")} onOpen={setOpen} />
      </section>
    </DashboardLayout>
  )
}
export function PublishExtensionPage() {
  const x = useText()
  const [file, setFile] = React.useState<File>()
  const [done, setDone] = React.useState(false)
  return (
    <DashboardLayout
      className="mx-auto max-w-2xl"
      title={x(["Publish an extension", "Eklenti yayımla"])}
      description={x(["A person reviews every first version.", "Her ilk sürümü bir kişi inceler."])}
    >
      {done ? (
        <p role="status">
          {x([
            "Sent for review. You get an email with the result.",
            "İncelemeye gönderildi. Sonuç e-postayla gelecek.",
          ])}
        </p>
      ) : (
        <>
          <section>
            <Text variant="subheading" as="h2" className="mb-2">
              {x(["Package", "Paket"])}
            </Text>
            <FileUploadForm accept=".zip" multiple={false} onFiles={([f]) => setFile(f)} />
            {file && <p className="mt-2 text-sm">{file.name}</p>}
          </section>
          <SchemaForm
            fields={[
              { name: "name", required: true, label: ["Name", "Ad"] },
              {
                name: "summary",
                required: true,
                label: ["One-line summary", "Tek satırlık özet"],
                validate: (v) =>
                  v.length > 80 ? ["Use 80 characters or fewer.", "En çok 80 karakter kullanın."] : undefined,
              },
              {
                name: "version",
                required: true,
                label: ["Version", "Sürüm"],
                value: "1.0.0",
                validate: (v) =>
                  /^\d+\.\d+\.\d+$/.test(v)
                    ? undefined
                    : ["Use a version such as 1.0.0.", "1.0.0 gibi bir sürüm kullanın."],
              },
              {
                name: "rights",
                type: "checkbox",
                required: true,
                label: ["I have the right to publish this code", "Bu kodu yayımlama hakkına sahibim"],
              },
            ]}
            submitLabel={["Send for review", "İncelemeye gönder"]}
            onSubmit={async () => {
              if (!file) return { error: ["Choose the package file first.", "Önce paket dosyasını seçin."] }
              await wait(400)
              setDone(true)
            }}
          />
        </>
      )}
    </DashboardLayout>
  )
}
/** Shows the theme on real controls, scoped to the preview area. */
export function ThemeDetailPage() {
  const x = useText()
  const [mode, setMode] = React.useState<"light" | "dark">("dark")
  const [on, setOn] = React.useState(false)
  return (
    <DashboardLayout
      title="Deep Slate"
      description="Northwind"
      actions={
        <Button size="sm" variant={on ? "outline" : "default"} onClick={() => setOn(!on)}>
          {x(on ? ["In use", "Kullanılıyor"] : ["Use theme", "Temayı kullan"])}
        </Button>
      }
    >
      <div className="flex gap-1">
        {(["light", "dark"] as const).map((m) => (
          <Button
            key={m}
            size="sm"
            variant={m === mode ? "secondary" : "ghost"}
            aria-pressed={m === mode}
            onClick={() => setMode(m)}
          >
            {x(m === "light" ? ["Light", "Açık"] : ["Dark", "Koyu"])}
          </Button>
        ))}
      </div>
      <ThemeScope mode={mode}>
        <div className="bg-background text-foreground grid gap-4 rounded-lg border p-6">
          <Text variant="heading" as="h2">
            {x(["Release plan", "Sürüm planı"])}
          </Text>
          <p className="text-muted-foreground">
            {x([
              "Version 2.4 focuses on search and recording.",
              "2.4 sürümü arama ve kayıt üzerine odaklanıyor.",
            ])}
          </p>
          <div className="flex gap-2">
            <Button>{x(["Save", "Kaydet"])}</Button>
            <Button variant="outline">{x(["Cancel", "Vazgeç"])}</Button>
            <Badge>{x(["New", "Yeni"])}</Badge>
          </div>
        </div>
      </ThemeScope>
    </DashboardLayout>
  )
}
export const pages = {
  "marketplace-home": MarketplaceHomePage,
  "product-detail": () => <ProductDetailPage />,
  "developer-profile": DeveloperProfilePage,
  "publish-extension": PublishExtensionPage,
  "theme-detail": ThemeDetailPage,
}
