import { Text } from "@kaiwen-ui/web"
import { useText } from "@kaiwen-ui/core"
import { foundations } from "@kaiwen-ui/examples"
import { manifest } from "@kaiwen-ui/manifest"
import { PageHeader } from "@kaiwen-ui/templates"
import * as React from "react"
import { guides, pathOf } from "./catalog.ts"
import { headings, Markdown, slug } from "./markdown.tsx"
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
  const x = useText()
  const guide = guides.find((g) => g.id === id)
  if (!guide) return <NotFound />
  const body = x(guide.body)
  return (
    <Column toc={headings(body)}>
      <PageHeader title={x(guide.title)} description={x(guide.description)} />
      <div className="mt-6">
        <Markdown key={body} source={body} />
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
