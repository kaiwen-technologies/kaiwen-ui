import { Badge, cn, Input, Text } from "@kaiwen/ui"
import { useText } from "@kaiwen/ui-core"
import type { ManifestItem } from "@kaiwen/ui-manifest"
import { categoryLabels, PageHeader, type TemplateCategory } from "@kaiwen/ui-templates"
import * as React from "react"
import { isNative, pathOf, templateId, templates } from "./catalog.ts"
import { Column, NotFound } from "./guides-page.tsx"
import { Code } from "./markdown.tsx"
import { OpenFrame, PreviewFrame, ViewportToggle, type Viewport } from "./preview.tsx"
import { href } from "./router.ts"

export function TemplatesPage() {
  const x = useText()
  const [query, setQuery] = React.useState("")
  const title = (i: ManifestItem) => x([i.name, i.titleTr ?? i.name])
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean)
  const shown = templates.filter((i) => {
    const text = `${title(i)} ${i.name} ${i.category} ${i.description}`.toLocaleLowerCase()
    return words.every((w) => text.includes(w))
  })
  return (
    <Column>
      <PageHeader
        title={x(["Templates", "Şablonlar"])}
        description={x([
          `${shown.length} complete pages with sample data`,
          `Örnek verili ${shown.length} tam sayfa`,
        ])}
      />
      <Input
        type="search"
        className="mt-4 max-w-72"
        aria-label={x(["Search templates", "Şablon ara"])}
        placeholder={x(["Search", "Ara"])}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {[...Map.groupBy(shown, (i) => i.category)].map(([category, items]) => (
        <section key={category} className="mt-8">
          <Text variant="subheading" as="h2">
            {category === "mobile" ? x(["Mobile", "Mobil"]) : x(categoryLabels[category as TemplateCategory])}{" "}
            <span className="text-muted-foreground font-normal tabular-nums">{items.length}</span>
          </Text>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {items.map((i) => (
              <li key={i.id} className="border-b">
                <a
                  href={href(pathOf(i))}
                  className="hover:bg-surface-hover focus-visible:ring-ring block px-2 py-1.5 outline-none focus-visible:ring-2"
                >
                  <span className="block">{title(i)}</span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {x([i.description, i.descriptionTr ?? i.description])}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Column>
  )
}
export function TemplatePage({ id }: { id: string }) {
  const x = useText()
  const at = templates.findIndex((t) => templateId(t) === id)
  const item = templates[at]
  const native = !!item && isNative(item)
  const [viewport, setViewport] = React.useState<Viewport>(native ? "mobile" : "desktop")
  if (!item) return <NotFound />
  const short = id.replace("native/", "")
  const src = native ? short : `page/${id}`
  const link = (i: ManifestItem | undefined, label: string) =>
    i && (
      <a className="text-brand underline underline-offset-4" href={href(pathOf(i))}>
        {label}: {x([i.name, i.titleTr ?? i.name])}
      </a>
    )
  return (
    <div className="px-6 py-6">
      <PageHeader
        title={x([item.name, item.titleTr ?? item.name])}
        description={x([item.description, item.descriptionTr ?? item.description])}
        actions={
          <>
            {native ? (
              <Badge variant="outline">iOS, Android</Badge>
            ) : (
              <ViewportToggle value={viewport} onValueChange={setViewport} />
            )}
            <OpenFrame src={src} native={native} />
          </>
        }
      />
      <PreviewFrame
        src={src}
        native={native}
        title={x([item.name, item.titleTr ?? item.name])}
        viewport={viewport}
        minWidth={1120}
        className={cn(
          "mt-4 rounded-lg border",
          viewport === "desktop" && "h-[42rem] max-h-[calc(100dvh-10rem)]",
        )}
      />
      <div className="mt-6 grid max-w-3xl gap-2">
        <Text variant="subheading" as="h2">
          {x(["Use it", "Kullanın"])}
        </Text>
        {item.registry && (
          <Code
            language="bash"
            code={`npx shadcn@latest add @kaiwen/${item.registry}`}
            label={x(["Registry command", "Kayıt komutu"])}
          />
        )}
        <Code
          code={
            native
              ? `import { screens } from "@kaiwen/ui-native/templates"\n\nconst Screen = screens["${short}"]`
              : `import { getTemplate } from "@kaiwen/ui-templates"\nimport { lazy } from "react"\n\nconst Page = lazy(getTemplate("${id}")!.load)`
          }
        />
      </div>
      <div className="mt-6 flex flex-wrap justify-between gap-4">
        {link(templates[at - 1], x(["Previous", "Önceki"]))}
        {link(templates[at + 1], x(["Next", "Sonraki"]))}
      </div>
    </div>
  )
}
