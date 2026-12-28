export type Platform = "web" | "desktop" | "ios" | "android"
export type ItemKind =
  "component" | "block" | "layout" | "template" | "hook" | "adapter" | "utility" | "theme" | "starter"
export type UpstreamId = "shadcn" | "elevenlabs" | "rnr"
export interface PropInfo {
  name: string
  type: string
  optional: boolean
  default?: string
  description?: string
}
export interface Source {
  id: UpstreamId | "kaiwen"
  component?: string
  revision?: string
  url?: string
  license: string
}
export interface ManifestItem {
  /** Canonical id. Native components are prefixed with `native/`. */
  id: string
  name: string
  kind: ItemKind
  package: string
  /** Module specifier to import from. */
  import: string
  exports: string[]
  category: string
  description: string
  platforms: Platform[]
  props: PropInfo[]
  /** Style variants and their options, read from the source. */
  variants: Record<string, string[]>
  dependencies: string[]
  /** Other catalog items used by the implementation. */
  uses: string[]
  /** Same concept on another platform. */
  overlaps: string[]
  related: string[]
  tokens: string[]
  file: string
  install: string
  registry?: string
  usage?: string
  /** More examples shown in the documentation. */
  examples?: { name: string; title: [en: string, tr: string]; code: string }[]
  accessibility: string[]
  localized: boolean
  source: Source
  stability: "stable" | "beta" | "experimental"
  deprecated?: { since: string; replacement?: string }
  adaptationStatus: "original" | "adapted" | "reimplemented"
  documentationStatus: "documented" | "api-only"
  testStatus: "tested" | "smoke" | "untested"
  /** Templates only. */
  titleTr?: string
  descriptionTr?: string
  family?: string
}
export interface UpstreamItem {
  name: string
  source: UpstreamId
  kind: "component" | "block" | "hook"
  path: string
  /** Git blob hash at the recorded revision. */
  hash: string
  dependencies: string[]
  status: "adapted" | "reimplemented" | "merged" | "covered" | "excluded"
  local: string[]
  note?: string
}
export interface UpstreamInventory {
  sources: Record<
    UpstreamId,
    { repo: string; revision: string; date: string; license: string; licenseHash: string }
  >
  items: UpstreamItem[]
}
export interface Manifest {
  version: string
  items: ManifestItem[]
}
export type StarterPlatform = "web" | "tauri" | "electron" | "expo"
export interface StarterSpec {
  id: string
  title: readonly [en: string, tr: string]
  description: readonly [en: string, tr: string]
  platforms: StarterPlatform[]
  pages: string[]
  mobilePages?: string[]
}
export interface GuideDoc {
  id: string
  title: string
  description: string
  body: string
}
