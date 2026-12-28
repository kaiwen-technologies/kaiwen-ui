import { KaiwenLogo, Text } from "@kaiwen/ui"
import { useText } from "@kaiwen/ui-core"
import { foundations } from "@kaiwen/ui-examples"
import { manifest, upstreamCoverage } from "@kaiwen/ui-manifest"
import { PageHeader } from "@kaiwen/ui-templates"
import * as React from "react"
import { guides, pathOf, templates } from "./catalog.ts"
import { Code, headings, Markdown, slug } from "./markdown.tsx"
import { PreviewFrame } from "./preview.tsx"
import { href } from "./router.ts"

export const Column = ({ children, toc }: { children: React.ReactNode; toc?: string[] }) => {
  const x = useText()
  return (
    <div className="mx-auto flex w-full max-w-5xl gap-8 px-6 py-8">
      <article className="min-w-0 flex-1">{children}</article>
      {!!toc?.length && (
        <nav
          aria-label={x(["On this page", "Bu sayfada"])}
          className="sticky top-8 hidden w-44 shrink-0 self-start xl:block"
        >
          <ul className="border-s ps-3 text-xs">
            {toc.map((h) => (
              <li key={h}>
                <a
                  href={`#${slug(h)}`}
                  className="text-muted-foreground hover:text-foreground block min-h-6 py-1"
                >
                  {h}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}
export function NotFound() {
  const x = useText()
  return (
    <Column>
      <PageHeader
        title={x(["Page not found", "Sayfa bulunamadı"])}
        description={x([
          "Search with Ctrl K, or start from the component list.",
          "Ctrl K ile arayın ya da bileşen listesinden başlayın.",
        ])}
      />
    </Column>
  )
}
export function GuidePage({ id }: { id: string }) {
  const guide = guides.find((g) => g.id === id)
  if (!guide) return <NotFound />
  return (
    <Column toc={headings(guide.body)}>
      <PageHeader title={guide.title} description={guide.description} />
      <div className="mt-6">
        <Markdown key={id} source={guide.body} />
      </div>
    </Column>
  )
}
export function FoundationPage({ id }: { id: string }) {
  const x = useText()
  const f = foundations.find((i) => i.id === id)
  if (!f) return <NotFound />
  return (
    <Column>
      <PageHeader title={x(f.title)} description={x(f.description)} />
      <div className="mt-6">
        <f.Component />
      </div>
    </Column>
  )
}
const count = (kind: string, native = false) =>
  manifest.items.filter((i) => i.kind === kind && i.id.startsWith("native/") === native).length

export function HomePage() {
  const x = useText()
  const rows: [string, number, string][] = [
    [x(["Web and desktop components", "Web ve masaüstü bileşenleri"]), count("component"), "/components"],
    [x(["Mobile components", "Mobil bileşenler"]), count("component", true), "/components"],
    [x(["Blocks", "Bloklar"]), count("block"), "/components"],
    [x(["Layouts", "Yerleşimler"]), count("layout") + count("layout", true), "/components"],
    [x(["Page templates", "Sayfa şablonları"]), templates.length, "/templates"],
  ]
  return (
    <Column>
      <KaiwenLogo aria-hidden className="mb-4 h-10" />
      <Text variant="heading" as="h1" className="text-2xl">
        Kaiwen UI
      </Text>
      <p className="text-md text-muted-foreground mt-2 max-w-[60ch] leading-(--k-leading-content)">
        {x([
          "A compact, neutral design system for web, desktop and mobile apps. Every page of this site is built with it.",
          "Web, masaüstü ve mobil uygulamalar için yoğun ve sade bir tasarım sistemi. Bu sitenin her sayfası onunla yapıldı.",
        ])}
      </p>
      <div className="mt-6 max-w-xl">
        <Code
          language="bash"
          label={x(["Install command", "Kurulum komutu"])}
          code="npx @kaiwen/ui-cli create my-app --platform web --starter minimal"
        />
      </div>
      <p className="text-muted-foreground mt-2 max-w-xl text-xs">
        {x([
          "Not on npm yet. Until the first release, build the packages from the repository.",
          "Henüz npm'de değil. İlk sürüme kadar paketleri depodan derleyin.",
        ])}{" "}
        <a className="text-brand underline underline-offset-4" href={href("/docs/getting-started")}>
          {x(["Getting started", "Başlangıç"])}
        </a>
      </p>
      <PreviewFrame
        src="page/notes-workspace"
        title={x(["Notes workspace", "Not çalışma alanı"])}
        minWidth={1120}
        className="mt-8 h-[34rem] rounded-lg border"
      />
      <ul className="mt-8 divide-y border-y">
        {rows.map(([label, n, to]) => (
          <li key={label}>
            <a
              href={href(to)}
              className="hover:bg-surface-hover focus-visible:ring-ring flex h-(--k-table-row) items-center justify-between px-2 outline-none focus-visible:ring-2"
            >
              {label}
              <span className="text-muted-foreground tabular-nums">{n}</span>
            </a>
          </li>
        ))}
      </ul>
      <Text variant="subheading" as="h2" className="mt-8">
        {x(["Upstream coverage", "Kaynak kütüphane kapsamı"])}
      </Text>
      <ul className="mt-2 divide-y border-y">
        {upstreamCoverage().map((c) => (
          <li key={c.source} className="flex h-(--k-table-row) items-center justify-between px-2">
            <span>
              {{ shadcn: "shadcn/ui", elevenlabs: "ElevenLabs UI", rnr: "React Native Reusables" }[
                c.source
              ] ?? c.source}
            </span>
            <span className="text-muted-foreground tabular-nums">
              {c.total - c.excluded} / {c.total}
            </span>
          </li>
        ))}
      </ul>
    </Column>
  )
}
export function ApiPage() {
  const x = useText()
  const packages = Map.groupBy(
    manifest.items.filter((i) => i.kind !== "template" && i.kind !== "starter"),
    (i) => i.import,
  )
  return (
    <Column toc={[...packages.keys()]}>
      <PageHeader
        title={x(["API reference", "API başvurusu"])}
        description={x([
          "Exports by entry point. Each links to its props.",
          "Giriş noktasına göre dışa aktarımlar. Her biri özelliklerine bağlanır.",
        ])}
      />
      {[...packages].map(([name, items]) => (
        <section key={name} className="mt-8">
          <Text variant="subheading" as="h2" id={slug(name)} className="scroll-mt-6 font-mono">
            {name}
          </Text>
          <ul className="mt-2 divide-y border-y">
            {items.map((i) => (
              <li key={i.id} className="grid gap-x-4 px-2 py-1.5 sm:grid-cols-[14rem_1fr]">
                <a href={href(pathOf(i))} className="hover:underline">
                  {i.name}
                </a>
                <span className="text-muted-foreground min-w-0 font-mono text-xs leading-5 break-words">
                  {i.exports.join(", ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Column>
  )
}
