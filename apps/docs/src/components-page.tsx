import {
  Badge,
  Button,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldLabel,
  Input,
  Text,
  Spinner,
} from "@kaiwen/ui"
import { useText, type L } from "@kaiwen/ui-core"
import { examples, Stage, stageOf, variants, type Variant } from "@kaiwen/ui-examples"
import { getItem, searchItems, type ManifestItem, type Platform } from "@kaiwen/ui-manifest"
import { PageHeader } from "@kaiwen/ui-templates"
import { CodeIcon } from "lucide-react"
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
const lazy = new Map<Variant["load"], React.ComponentType>()
function Example({ load }: { load: Variant["load"] }) {
  const x = useText()
  if (!lazy.has(load)) lazy.set(load, React.lazy(load))
  const Component = lazy.get(load)!
  return (
    <PreviewBoundary
      message={x(["The preview failed. Reload the page.", "Önizleme açılamadı. Sayfayı yenileyin."])}
    >
      <React.Suspense fallback={<Spinner className="text-muted-foreground mx-auto" />}>
        <Component />
      </React.Suspense>
    </PreviewBoundary>
  )
}
/** Popups may leave the box, so nothing here clips them vertically. */
const InPage = ({ id, load }: { id: string; load: Variant["load"] }) => (
  <div className="flex min-h-48 flex-col justify-center overflow-x-clip px-4 py-8 sm:px-8">
    <Stage id={id}>
      <Example load={load} />
    </Stage>
  </div>
)
function ShowCode({ code, label }: { code: string; label: string }) {
  const x = useText()
  const [open, setOpen] = React.useState(false)
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="border-t">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground m-1">
          <CodeIcon />
          {x(open ? ["Hide code", "Kodu gizle"] : ["View code", "Kodu göster"])}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-2 pb-2">
        <Code code={code} label={label} />
      </CollapsibleContent>
    </Collapsible>
  )
}
/** Examples that fill a window are drawn in one, so their breakpoints and scroll areas are real. */
function Preview({ item }: { item: ManifestItem }) {
  const x = useText()
  const native = isNative(item)
  const [viewport, setViewport] = React.useState<Viewport>(native ? "mobile" : "desktop")
  const src = native ? item.id.slice(7) : `example/${item.id}`
  const load = examples[item.id]
  if (native ? !item.usage : !load) return null
  const fills = stageOf(item.id) === "fill"
  return (
    <section aria-label={x(["Preview", "Önizleme"])} className="mt-6 rounded-lg border">
      <div className="bg-toolbar flex h-[calc(var(--k-control-sm)+0.75rem)] items-center justify-end gap-1 rounded-t-lg border-b px-1.5">
        <ViewportToggle value={viewport} onValueChange={setViewport} native={native} />
        <OpenFrame src={src} native={native} />
      </div>
      {native || fills || viewport !== "desktop" ? (
        <PreviewFrame
          src={src}
          native={native}
          title={item.name}
          viewport={viewport}
          minWidth={fills ? 1040 : undefined}
          className={viewport === "desktop" ? "h-[28rem]" : undefined}
        />
      ) : (
        <InPage id={item.id} load={load!} />
      )}
      {item.usage && (
        <ShowCode code={item.usage} label={x([`${item.name} example`, `${item.name} örneği`])} />
      )}
    </section>
  )
}
function Variants({ item }: { item: ManifestItem }) {
  const x = useText()
  return variants[item.id]?.map((v) => {
    const code = item.examples?.find((e) => e.name === v.name)?.code
    return (
      <section key={v.name} aria-labelledby={`example-${v.name}`} className="mt-6">
        <h3 id={`example-${v.name}`} className="mb-2 font-medium">
          {x(v.title)}
        </h3>
        <div className="rounded-lg border">
          <InPage id={item.id} load={v.load} />
          {code && <ShowCode code={code} label={x([`${v.title[0]} example`, `${v.title[1]} örneği`])} />}
        </div>
      </section>
    )
  })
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
        <Code code={`import { ${item.exports.join(", ")} } from "${item.import}"`} />
      </Section>
      {!!variants[item.id] && (
        <Section title={["Examples", "Örnekler"]}>
          <Variants item={item} />
        </Section>
      )}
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
