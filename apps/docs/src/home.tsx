import { Button, ThemeScope, ToggleGroup, ToggleGroupItem, useTheme } from "@kaiwen/ui"
import { useText, type L } from "@kaiwen/ui-core"
import { manifest, upstreamCoverage } from "@kaiwen/ui-manifest"
import { defaultTheme, readableOn, type ThemeConfig } from "@kaiwen/ui-tokens"
import { ArrowRightIcon, CheckIcon, PaletteIcon } from "lucide-react"
import * as React from "react"
import { templates } from "./catalog.ts"
import { Code } from "./markdown.tsx"
import { PreviewFrame } from "./preview.tsx"
import { href } from "./router.ts"
import { Showcase } from "./showcase.tsx"
import { handOver } from "./theme-handover.ts"

/** Main color in light and dark mode. The first one keeps the neutral default. */
const tones: { id: string; label: L; light: string; dark: string }[] = [
  { id: "neutral", label: ["Neutral", "Nötr"], light: "#1f1f1f", dark: "#ebebeb" },
  { id: "blue", label: ["Blue", "Mavi"], light: "#2f5fc2", dark: "#8fb2f2" },
  { id: "green", label: ["Green", "Yeşil"], light: "#23713f", dark: "#7cc998" },
  { id: "violet", label: ["Violet", "Mor"], light: "#6a48bd", dark: "#bba4ee" },
  { id: "orange", label: ["Orange", "Turuncu"], light: "#a8480f", dark: "#f0a878" },
  { id: "rose", label: ["Rose", "Gül"], light: "#b02c55", dark: "#f098b1" },
]
const corners: { id: string; label: L; scale: number }[] = [
  { id: "sharp", label: ["Sharp", "Keskin"], scale: 0.3 },
  { id: "normal", label: ["Default", "Varsayılan"], scale: 1 },
  { id: "round", label: ["Round", "Yuvarlak"], scale: 1.8 },
]
const count = (kind: string, native = false) =>
  manifest.items.filter((i) => i.kind === kind && i.id.startsWith("native/") === native).length

function Heading({ title, text, to, link }: { title: string; text: string; to: string; link: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-muted-foreground mt-1 max-w-[60ch] text-sm">{text}</p>
      </div>
      <Button asChild variant="outline" size="sm">
        <a href={href(to)}>
          {link}
          <ArrowRightIcon className="rtl:-scale-x-100" />
        </a>
      </Button>
    </div>
  )
}

export function HomePage() {
  const x = useText()
  const { resolvedMode } = useTheme()
  const [tone, setTone] = React.useState("neutral")
  const [corner, setCorner] = React.useState("normal")
  const theme = React.useMemo<ThemeConfig>(() => {
    const t = tones.find((i) => i.id === tone)!
    return {
      ...defaultTheme,
      radiusScale: corners.find((c) => c.id === corner)!.scale,
      ...(tone !== "neutral" && {
        accent: t.light,
        colors: {
          light: { primary: t.light, "primary-foreground": "#ffffff" },
          dark: { primary: t.dark, "primary-foreground": "#161616" },
        },
      }),
    }
  }, [tone, corner])
  const numbers: [string, number, string][] = [
    [x(["Web and desktop components", "Web ve masaüstü bileşeni"]), count("component"), "/components"],
    [x(["Mobile components", "Mobil bileşen"]), count("component", true), "/components"],
    [
      x(["Blocks and layouts", "Blok ve yerleşim"]),
      count("block") + count("layout") + count("layout", true),
      "/components",
    ],
    [x(["Page templates", "Sayfa şablonu"]), templates.length, "/templates"],
  ]
  return (
    <div>
      <section className="mx-auto max-w-3xl px-6 pt-16 pb-12 text-center sm:pt-24 sm:pb-16">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {x([
            "One design system for web, desktop and mobile",
            "Web, masaüstü ve mobil için tek tasarım sistemi",
          ])}
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-[56ch] text-base text-balance">
          {x([
            "Compact, accessible components for apps people work in all day. Install the packages, or copy the source and make it your own.",
            "Bütün gün içinde çalışılan uygulamalar için yoğun ve erişilebilir bileşenler. Paketleri kurun ya da kaynağı kopyalayıp kendinize göre değiştirin.",
          ])}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Button asChild size="lg">
            <a href={href("/docs/getting-started")}>{x(["Get started", "Başlayın"])}</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={href("/components")}>{x(["Browse components", "Bileşenlere bakın"])}</a>
          </Button>
        </div>
      </section>

      <section aria-label={x(["Live components", "Çalışan bileşenler"])}>
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 pb-5 sm:px-6">
          <ToggleGroup
            type="single"
            value={tone}
            onValueChange={(v) => v && setTone(v)}
            aria-label={x(["Main color", "Ana renk"])}
          >
            {tones.map((t) => (
              <ToggleGroupItem
                key={t.id}
                value={t.id}
                aria-label={x(t.label)}
                title={x(t.label)}
                className="px-1.5"
              >
                <span
                  className="grid size-5 place-items-center rounded-full [&_svg]:size-3"
                  style={{ backgroundColor: t[resolvedMode], color: readableOn(t[resolvedMode]) }}
                >
                  {tone === t.id && <CheckIcon />}
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ToggleGroup
            type="single"
            size="sm"
            value={corner}
            onValueChange={(v) => v && setCorner(v)}
            aria-label={x(["Corners", "Köşeler"])}
          >
            {corners.map((c) => (
              <ToggleGroupItem key={c.id} value={c.id} className="px-2.5">
                {x(c.label)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handOver({ ...theme, name: x(["From the home page", "Ana sayfadan"]) })}
          >
            <PaletteIcon />
            {x(["Continue in Theme Studio", "Tema Stüdyosu'nda sürdür"])}
          </Button>
        </div>
        <ThemeScope theme={theme} className="bg-surface-recessed border-y">
          <div className="mx-auto max-w-[90rem] px-4 pt-6 pb-2 sm:px-6">
            <Showcase />
          </div>
        </ThemeScope>
      </section>

      <div className="mx-auto max-w-6xl px-6">
        <ul className="grid grid-cols-2 border-b py-10 md:grid-cols-4">
          {numbers.map(([label, n, to]) => (
            <li key={label}>
              <a
                href={href(to)}
                className="hover:bg-surface-hover focus-visible:ring-ring block rounded-lg px-3 py-2 outline-none focus-visible:ring-2"
              >
                <span className="block text-2xl font-semibold tabular-nums">{n}</span>
                <span className="text-muted-foreground text-xs">{label}</span>
              </a>
            </li>
          ))}
        </ul>

        <section className="py-12">
          <Heading
            title={x(["Whole pages, not only parts", "Yalnızca parçalar değil, bütün sayfalar"])}
            text={x([
              "Templates have real states, keyboard support and texts in English and Turkish. This one is a working notes app.",
              "Şablonların gerçek durumları, klavye desteği, İngilizce ve Türkçe metinleri var. Bu, çalışan bir not uygulaması.",
            ])}
            to="/templates"
            link={x(["All templates", "Tüm şablonlar"])}
          />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <PreviewFrame
              src="page/notes-workspace"
              title={x(["Notes workspace", "Not çalışma alanı"])}
              minWidth={1040}
              className="h-[36rem] rounded-xl border"
            />
            <PreviewFrame
              src="mobile-chat"
              native
              viewport="mobile"
              contain
              title={x(["Mobile chat screen", "Mobil sohbet ekranı"])}
              className="hidden h-[36rem] p-0! lg:block lg:bg-transparent"
            />
          </div>
        </section>

        <section className="border-t py-12">
          <Heading
            title={x(["Use it your way", "İstediğiniz gibi kullanın"])}
            text={x([
              "Not on npm yet. Until the first release, build the packages from the repository.",
              "Henüz npm'de değil. İlk sürüme kadar paketleri depodan derleyin.",
            ])}
            to="/docs/getting-started"
            link={x(["Getting started", "Başlangıç"])}
          />
          <div className="grid gap-6 md:grid-cols-3">
            {(
              [
                [
                  x(["Start an app", "Uygulama başlatın"]),
                  "npx @kaiwen/ui-cli create my-app --platform web --starter minimal",
                ],
                [x(["Copy a component", "Bileşen kopyalayın"]), "npx shadcn@latest add @kaiwen/voice-picker"],
                [x(["Give it to your agent", "Ajanınıza verin"]), "npx -y @kaiwen/ui-mcp"],
              ] as const
            ).map(([title, code]) => (
              <div key={title} className="min-w-0">
                <h3 className="mb-2 text-sm font-medium">{title}</h3>
                <Code language="bash" label={title} code={code} />
              </div>
            ))}
          </div>
        </section>
      </div>
      <footer className="text-muted-foreground border-t text-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-6 gap-y-2 px-6 py-6">
          <span>{x(["MIT license", "MIT lisansı"])}</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
            {x(["Coverage", "Kapsam"])}:
            {upstreamCoverage().map((c) => (
              <span key={c.source}>
                {{ shadcn: "shadcn/ui", elevenlabs: "ElevenLabs UI", rnr: "React Native Reusables" }[
                  c.source
                ] ?? c.source}{" "}
                {c.total - c.excluded}/{c.total}
              </span>
            ))}
          </span>
        </div>
      </footer>
    </div>
  )
}
