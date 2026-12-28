import data from "./generated/manifest.json" with { type: "json" }
import upstreamData from "./generated/upstream.json" with { type: "json" }
import type { GuideDoc, ItemKind, Manifest, ManifestItem, Platform, UpstreamInventory } from "./types.ts"

export type * from "./types.ts"
export * from "./registry.ts"
export * from "./starters.ts"
import docsData from "./generated/docs.json" with { type: "json" }
export const manifest = data as unknown as Manifest
export const upstream = upstreamData as unknown as UpstreamInventory
/** Guides from docs/guides, as Markdown. */
export const docs = docsData as GuideDoc[]

export const getItem = (id: string): ManifestItem | undefined =>
  manifest.items.find((i) => i.id === id) ??
  manifest.items.find((i) => i.name.toLowerCase() === id.toLowerCase() || i.exports.includes(id))

export interface Query {
  kind?: ItemKind
  platform?: Platform
  category?: string
}
export const listItems = ({ kind, platform, category }: Query = {}): ManifestItem[] =>
  manifest.items.filter(
    (i) =>
      (!kind || i.kind === kind) &&
      (!platform || i.platforms.includes(platform)) &&
      (!category || i.category === category),
  )

/** Ranked text search: names outrank ids and categories, which outrank descriptions. Every word must match somewhere. */
export function searchItems(query: string, filter: Query = {}, limit = 20): ManifestItem[] {
  const words = query
    .toLocaleLowerCase("en")
    .split(/[\s/_-]+/)
    .filter(Boolean)
  if (!words.length) return listItems(filter).slice(0, limit)
  return listItems(filter)
    .map((item) => {
      const fields: [string, number][] = [
        [item.name, 8],
        [item.titleTr ?? "", 8],
        [item.id, 6],
        [item.exports.join(" "), 4],
        [item.category, 3],
        [item.description, 2],
        [item.descriptionTr ?? "", 2],
      ]
      let score = 0
      for (const word of words) {
        const best = Math.max(
          ...fields.map(([text, weight]) => {
            const t = text.toLocaleLowerCase("en")
            return t === word
              ? weight * 3
              : new RegExp(`(^|[^\\p{L}])${word.replace(/[^\p{L}\p{N}]/gu, "\\$&")}`, "u").test(t)
                ? weight * 2
                : t.includes(word)
                  ? weight
                  : 0
          }),
        )
        if (!best) return { item, score: 0 }
        score += best
      }
      return { item, score }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id))
    .slice(0, limit)
    .map((r) => r.item)
}
/** Catalog entry for a runtime semantic node's `definition`. */
export const definitionOf = (definitionId: string | undefined) =>
  definitionId ? getItem(definitionId) : undefined

export interface Coverage {
  source: string
  total: number
  adapted: number
  reimplemented: number
  merged: number
  covered: number
  excluded: number
}
export const upstreamCoverage = (kind: "component" | "block" | "hook" = "component"): Coverage[] =>
  (["shadcn", "elevenlabs", "rnr"] as const).map((source) => {
    const items = upstream.items.filter((i) => i.source === source && i.kind === kind)
    const count = (s: string) => items.filter((i) => i.status === s).length
    return {
      source,
      total: items.length,
      adapted: count("adapted"),
      reimplemented: count("reimplemented"),
      merged: count("merged"),
      covered: count("covered"),
      excluded: count("excluded"),
    }
  })
