import type { L } from "@kaiwen/ui-core"
import { docs, manifest, type ManifestItem } from "@kaiwen/ui-manifest"
import { getTemplate } from "@kaiwen/ui-templates"
import architecture from "../../../docs/architecture/overview.md?raw"
import changelog from "../../../CHANGELOG.md?raw"
import contributing from "../../../CONTRIBUTING.md?raw"
import principles from "../../../DESIGN_PRINCIPLES.md?raw"

export interface Guide {
  id: string
  title: string
  description: string
  body: string
}
const page = (id: string, title: string, description: string, source: string): Guide => ({
  id,
  title,
  description,
  body: source.replace(/^# .+\n+/, ""),
})
export const guides: Guide[] = [
  ...docs,
  page("design-principles", "Design principles", "What the design system optimizes for.", principles),
  page("architecture", "Architecture", "How the packages fit together.", architecture),
  page("contributing", "Contributing", "Set up the repository and propose a change.", contributing),
  page("changelog", "Changelog", "Notable changes per version.", changelog),
]
export const isNative = (i: ManifestItem) => i.id.startsWith("native/")
export const pathOf = (i: ManifestItem) =>
  i.kind === "template" ? `/templates/${templateId(i)}` : `/components/${i.id}`
/** Address and frame id of a template: `ai-chat`, or `native/mobile-chat` for a phone screen. */
export const templateId = (i: ManifestItem) => i.id.replace("template/", "")
export const templates = manifest.items.filter(
  (i) => i.kind === "template" && (isNative(i) || getTemplate(templateId(i))),
)

const audio = (i: ManifestItem) => i.category === "audio"
const ai = (i: ManifestItem) => i.category === "ai"
export interface Group {
  id: string
  title: L
  match: (i: ManifestItem) => boolean
}
/** Every catalog item except templates and starters belongs to exactly one group. */
export const groups: Group[] = [
  { id: "native", title: ["Mobile components", "Mobil bileşenler"], match: isNative },
  { id: "block", title: ["Blocks", "Bloklar"], match: (i) => i.kind === "block" },
  { id: "layout", title: ["Layouts", "Yerleşimler"], match: (i) => i.kind === "layout" },
  {
    id: "hook",
    title: ["Hooks and utilities", "Hook ve yardımcılar"],
    match: (i) => ["hook", "utility", "adapter", "theme"].includes(i.kind),
  },
  { id: "audio", title: ["Audio components", "Ses bileşenleri"], match: audio },
  { id: "ai", title: ["AI components", "Yapay zekâ bileşenleri"], match: ai },
  {
    id: "desktop",
    title: ["Desktop components", "Masaüstü bileşenleri"],
    match: (i) => i.package === "@kaiwen/ui-desktop",
  },
  { id: "web", title: ["Web components", "Web bileşenleri"], match: () => true },
]
const order = ["web", "desktop", "audio", "ai", "native", "block", "layout", "hook"]
export const catalog = order.map((id) => {
  const at = groups.findIndex((g) => g.id === id)
  const items = manifest.items.filter(
    (i) =>
      !["template", "starter"].includes(i.kind) &&
      groups[at].match(i) &&
      !groups.slice(0, at).some((g) => g.match(i)),
  )
  return { ...groups[at], items: items.toSorted((a, b) => a.name.localeCompare(b.name, "en")) }
})
