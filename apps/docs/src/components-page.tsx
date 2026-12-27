import { Badge, Checkbox, cn, Field, FieldLabel, Input, Text } from "@kaiwen/ui"
import { useText, type L } from "@kaiwen/ui-core"
import { examples } from "@kaiwen/ui-examples"
import { getItem, searchItems, type ManifestItem, type Platform } from "@kaiwen/ui-manifest"
import { PageHeader } from "@kaiwen/ui-templates"
import * as React from "react"
import { catalog, isNative, pathOf } from "./catalog.ts"
import { Column, NotFound } from "./guides-page.tsx"
import { Code } from "./markdown.tsx"
import { OpenFrame, PreviewFrame, ViewportToggle, type Viewport } from "./preview.tsx"
import { href } from "./router.ts"

const platforms: Record<Platform, string> = { web: "Web", desktop: "Desktop", ios: "iOS", android: "Android" }

export function ComponentsPage() {
  const x = useText()
  const [query, setQuery] = React.useState("")
  const [platform, setPlatform] = React.useState<Platform[]>([])
  const found = React.useMemo(
    () => (query.trim() ? new Set(searchItems(query, {}, 200).map((i) => i.id)) : null),
    [query],
  )
  const visible = (i: ManifestItem) =>
    (!found || found.has(i.id)) && platform.every((p) => i.platforms.includes(p))
  const shown = catalog.map((g) => ({ ...g, items: g.items.filter(visible) })).filter((g) => g.items.length)
  const total = shown.reduce((n, g) => n + g.items.length, 0)
  return (
    <Column>
      <PageHeader
        title={x(["Components", "Bileşenler"])}
        description={x([`${total} items`, `${total} öğe`])}
      />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Input
          type="search"
          className="w-full max-w-72"
          aria-label={x(["Search components", "Bileşen ara"])}
          placeholder={x(["Search", "Ara"])}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {(Object.keys(platforms) as Platform[]).map((p) => (
          <Field key={p} orientation="horizontal" className="w-auto">
            <Checkbox
              id={`p-${p}`}
              checked={platform.includes(p)}
              onCheckedChange={(on) => setPlatform(on ? [...platform, p] : platform.filter((v) => v !== p))}
            />
            <FieldLabel htmlFor={`p-${p}`} className="font-normal">
              {platforms[p]}
            </FieldLabel>
          </Field>
        ))}
      </div>
      {shown.map((g) => (
        <section key={g.id} className="mt-8">
          <Text variant="subheading" as="h2">
            {x(g.title)}{" "}
            <span className="text-muted-foreground font-normal tabular-nums">{g.items.length}</span>
          </Text>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {g.items.map((i) => (
              <li key={i.id} className="border-b">
                <a
                  href={href(pathOf(i))}
                  className="hover:bg-surface-hover focus-visible:ring-ring block px-2 py-1.5 outline-none focus-visible:ring-2"
                >
                  <span className="block">{i.name}</span>
                  <span className="text-muted-foreground block truncate text-xs">{i.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!total && (
        <p className="text-muted-foreground mt-8">
          {x([
            "No component matches. Try a shorter word.",
            "Eşleşen bileşen yok. Daha kısa bir sözcük deneyin.",
          ])}
        </p>
      )}
    </Column>
  )
}

class PreviewBoundary extends React.Component<
  { children: React.ReactNode; message: string },
  { failed: boolean }
> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? (
      <p className="text-destructive text-sm">{this.props.message}</p>
    ) : (
      this.props.children
    )
  }
}
const lazy = new Map<string, React.ComponentType>()
function Example({ id }: { id: string }) {
  const x = useText()
  if (!lazy.has(id)) lazy.set(id, React.lazy(examples[id]))
  const Component = lazy.get(id)!
  return (
    <PreviewBoundary
      message={x(["The preview failed. Reload the page.", "Önizleme açılamadı. Sayfayı yenileyin."])}
    >
      <React.Suspense fallback={null}>
        <Component />
      </React.Suspense>
    </PreviewBoundary>
  )
}
function Preview({ item }: { item: ManifestItem }) {
  const x = useText()
  const native = isNative(item)
  const [viewport, setViewport] = React.useState<Viewport>("desktop")
  const src = native ? item.id.slice(7) : `example/${item.id}`
  if (!native && !examples[item.id]) return null
  return (
    <section aria-label={x(["Preview", "Önizleme"])} className="mt-6 overflow-hidden rounded-lg border">
      <div className="bg-toolbar flex h-9 items-center justify-end gap-1 border-b px-1.5">
        {!native && <ViewportToggle value={viewport} onValueChange={setViewport} />}
        <OpenFrame src={src} native={native} />
      </div>
      {native || viewport !== "desktop" ? (
        <PreviewFrame
          src={src}
          native={native}
          title={item.name}
          viewport={native ? "mobile" : viewport}
          className="max-h-[36rem]"
        />
      ) : (
        <div className="flex min-h-40 items-center justify-center overflow-x-auto p-6">
          <div className={cn("flex w-full min-w-0 justify-center [&>*]:min-w-0")}>
            <Example id={item.id} />
          </div>
        </div>
      )}
    </section>
  )
}
const Section = ({ title, children }: { title: L; children: React.ReactNode }) => {
  const x = useText()
  return (
    <section className="mt-8">
      <Text variant="subheading" as="h2" className="mb-2">
        {x(title)}
      </Text>
      {children}
    </section>
  )
}
const Links = ({ ids }: { ids: string[] }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1">
    {ids.flatMap((id) => {
      const i = getItem(id)
      return i
        ? [
            <li key={id}>
              <a className="text-brand underline underline-offset-4" href={href(pathOf(i))}>
                {i.name}
                {isNative(i) ? " (mobile)" : ""}
              </a>
            </li>,
          ]
        : []
    })}
  </ul>
)

export function ComponentPage({ id }: { id: string }) {
  const x = useText()
  const item = getItem(id)
  if (!item || item.kind === "template") return <NotFound />
  const source = item.source
  return (
    <Column>
      <PageHeader title={item.name} description={item.description} />
      <div className="mt-2 flex flex-wrap gap-1.5">
        {item.platforms.map((p) => (
          <Badge key={p} variant="outline">
            {platforms[p]}
          </Badge>
        ))}
        <Badge variant="secondary">{item.stability}</Badge>
      </div>
      <Preview item={item} />
      <Section title={["Install", "Kurulum"]}>
        <div className="grid gap-2">
          <Code
            language="bash"
            code={item.install}
            label={x(["Package install command", "Paket kurulum komutu"])}
          />
          {item.registry && (
            <>
              <p className="text-muted-foreground text-xs">
                {x(["Or copy the source into your project:", "Ya da kaynağı projenize kopyalayın:"])}
              </p>
              <Code
                language="bash"
                code={`npx shadcn@latest add @kaiwen/${item.registry}`}
                label={x(["Registry command", "Kayıt komutu"])}
              />
            </>
          )}
        </div>
      </Section>
      <Section title={["Usage", "Kullanım"]}>
        <Code code={item.usage ?? `import { ${item.exports.join(", ")} } from "${item.import}"`} />
      </Section>
      {!!item.props.length && (
        <Section title={["Props", "Özellikler"]}>
          <div
            className="overflow-x-auto border-y"
            tabIndex={0}
            role="region"
            aria-label={x(["Props", "Özellikler"])}
          >
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b">
                  {(
                    [
                      ["Name", "Ad"],
                      ["Type", "Tür"],
                      ["Default", "Varsayılan"],
                      ["Description", "Açıklama"],
                    ] as L[]
                  ).map((h) => (
                    <th key={h[0]} className="px-2 py-1.5 text-start font-medium">
                      {x(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {item.props.map((p) => (
                  <tr key={p.name} className="align-top">
                    <td className="px-2 py-1.5 font-mono whitespace-nowrap">
                      {p.name}
                      {!p.optional && (
                        <span className="text-destructive" title={x(["Required", "Zorunlu"])}>
                          *
                        </span>
                      )}
                    </td>
                    <td className="text-muted-foreground min-w-48 px-2 py-1.5 font-mono break-words">
                      {p.type}
                    </td>
                    <td className="px-2 py-1.5 font-mono">{p.default ?? ""}</td>
                    <td className="min-w-40 px-2 py-1.5">{p.description ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground mt-2 text-xs">
            {x(["Inherited element props are not listed.", "Öğeden devralınan özellikler listelenmez."])}
          </p>
        </Section>
      )}
      {!!Object.keys(item.variants).length && (
        <Section title={["Variants", "Çeşitler"]}>
          <dl className="grid gap-2">
            {Object.entries(item.variants).map(([k, v]) => (
              <div key={k} className="flex flex-wrap items-baseline gap-2">
                <dt className="w-24 font-mono text-xs">{k}</dt>
                <dd className="flex flex-wrap gap-1">
                  {v.map((o) => (
                    <Badge key={o} variant="outline" className="font-mono">
                      {o}
                    </Badge>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {!!item.accessibility.length && (
        <Section title={["Accessibility", "Erişilebilirlik"]}>
          <ul className="list-disc space-y-1 ps-5">
            {item.accessibility.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Section>
      )}
      {(!!item.dependencies.length || !!item.uses.length) && (
        <Section title={["Dependencies", "Bağımlılıklar"]}>
          {!!item.dependencies.length && (
            <p className="mb-2 font-mono text-xs">{item.dependencies.join(", ")}</p>
          )}
          <Links ids={item.uses} />
        </Section>
      )}
      {!!item.overlaps.length && (
        <Section title={["On other platforms", "Diğer platformlarda"]}>
          <Links ids={item.overlaps} />
        </Section>
      )}
      {!!item.related.length && (
        <Section title={["Related", "İlgili"]}>
          <Links ids={item.related} />
        </Section>
      )}
      <Section title={["Source", "Kaynak"]}>
        <p className="text-muted-foreground">
          {source.id === "kaiwen" ? (
            x(["Written for Kaiwen UI. MIT.", "Kaiwen UI için yazıldı. MIT."])
          ) : (
            <>
              {x(["Based on", "Şundan uyarlandı:"])}{" "}
              <a className="text-brand underline underline-offset-4" href={source.url}>
                {
                  { shadcn: "shadcn/ui", elevenlabs: "ElevenLabs UI", rnr: "React Native Reusables" }[
                    source.id
                  ]
                }{" "}
                {source.component}
              </a>
              , {source.license}.
            </>
          )}
        </p>
        <p className="text-muted-foreground mt-1 font-mono text-xs">{item.file}</p>
      </Section>
    </Column>
  )
}
