import type { ActionInfo } from "./types.ts"

export interface ResolveOptions {
  locale?: string
  /** Also accept near matches (one typo per ~4 letters). They are never reported as exact. */
  fuzzy?: boolean
  limit?: number
  filter?: (action: ActionInfo) => boolean
  /** Localized labels by action id. */
  labels?: Record<string, string>
}
export interface ActionCandidate {
  action: ActionInfo
  match: "id" | "label" | "alias" | "keyword" | "fuzzy"
  score: number
}
export type Resolution =
  | { status: "resolved"; action: ActionInfo; candidates: ActionCandidate[] }
  | { status: "ambiguous" | "none"; candidates: ActionCandidate[] }

function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]!
}

/**
 * Deterministic text → action lookup. "resolved" requires exactly one best exact match;
 * everything weaker is returned as candidates for the caller to present. Nothing is executed.
 */
export function resolveAction(
  query: string,
  actions: ActionInfo[],
  options: ResolveOptions = {},
): Resolution {
  const norm = (s: string) =>
    s
      .toLocaleLowerCase(options.locale)
      .normalize("NFC")
      .replace(/[\s\p{P}]+/gu, " ")
      .trim()
  const q = norm(query)
  if (!q) return { status: "none", candidates: [] }
  const candidates: ActionCandidate[] = []
  for (const action of actions) {
    if (options.filter && !options.filter(action)) continue
    const labels = [action.label, options.labels?.[action.id]].filter((l) => l !== undefined)
    const names = [...labels, ...(action.aliases ?? [])].map(norm)
    const words = q.split(" ")
    const hit = ((): [ActionCandidate["match"], number] | null => {
      if (action.id === query.trim()) return ["id", 100]
      if (labels.some((l) => norm(l) === q)) return ["label", 90]
      if (action.aliases?.some((a) => norm(a) === q)) return ["alias", 80]
      const terms = new Set([...names, ...(action.keywords ?? []).map(norm)].flatMap((n) => n.split(" ")))
      if (words.every((w) => terms.has(w))) return ["keyword", 60]
      if (words.every((w) => [...terms].some((x) => x.startsWith(w)))) return ["keyword", 50]
      if (options.fuzzy) {
        const max = Math.max(1, Math.floor(q.length / 4))
        const best = Math.min(...names.map((n) => distance(q, n, max)))
        if (best <= max) return ["fuzzy", 40 - best]
      }
      return null
    })()
    if (hit) candidates.push({ action, match: hit[0], score: hit[1] })
  }
  candidates.sort((a, b) => b.score - a.score || a.action.id.localeCompare(b.action.id))
  const [first, second] = candidates
  if (!first) return { status: "none", candidates }
  const list = candidates.slice(0, options.limit ?? 10)
  return first.score >= 80 && second?.score !== first.score
    ? { status: "resolved", action: first.action, candidates: list }
    : { status: "ambiguous", candidates: list }
}
