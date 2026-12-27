import { SCHEMA_VERSION, type SemanticNode } from "./types.ts"

export const sensitiveKey =
  /pass(word|code|phrase)|secret|token|api[-_]?key|credential|authorization|cookie|session[-_]?id|private|clipboard|cvv|card[-_]?number|\biban\b|\bssn\b|^value$|^content$|^text$/i

export interface SanitizeOptions {
  /** Metadata keys to keep although they look sensitive. */
  allow?: readonly string[]
  /** Extra redaction, applied last. Return undefined to drop the value. */
  redact?: (key: string, value: unknown) => unknown
}

const MAX_STRING = 500
const MAX_DEPTH = 4

/** Returns plain JSON data: no functions, elements, handles, cycles or sensitive keys. */
export function sanitizeMetadata(
  input: Record<string, unknown> | undefined,
  options: SanitizeOptions = {},
): Record<string, unknown> | undefined {
  if (!input) return undefined
  const clean = (value: unknown, depth: number): unknown => {
    if (value === null || typeof value === "boolean") return value
    if (typeof value === "number") return Number.isFinite(value) ? value : undefined
    if (typeof value === "string") return value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…` : value
    if (typeof value !== "object" || depth >= MAX_DEPTH) return undefined
    if (Array.isArray(value))
      return value
        .slice(0, 100)
        .map((v) => clean(v, depth + 1))
        .filter((v) => v !== undefined)
    const proto = Object.getPrototypeOf(value) as unknown
    // Class instances and React elements are runtime objects, not data.
    if ((proto !== Object.prototype && proto !== null) || "$$typeof" in value) return undefined
    return record(value as Record<string, unknown>, depth + 1)
  }
  const record = (obj: Record<string, unknown>, depth: number) => {
    const out: Record<string, unknown> = {}
    for (const [key, raw] of Object.entries(obj)) {
      if (sensitiveKey.test(key) && !options.allow?.includes(key)) continue
      let value = clean(raw, depth)
      if (options.redact && value !== undefined) value = options.redact(key, value)
      if (value !== undefined) out[key] = value
    }
    return out
  }
  const result = record(input, 0)
  return Object.keys(result).length ? result : undefined
}

const idPattern = /^[A-Za-z0-9][\w.:/-]{0,199}$/
export const isValidId = (id: unknown): id is string => typeof id === "string" && idPattern.test(id)

/** Validates external data, e.g. a snapshot file, and upgrades older schema versions. */
export function validateNode(input: unknown): { node: SemanticNode | null; errors: string[] } {
  const errors: string[] = []
  if (typeof input !== "object" || input === null) return { node: null, errors: ["Node must be an object."] }
  const n = { ...(input as Record<string, unknown>) }
  // Version 0 (unversioned drafts) used `type` for componentType.
  if (n.schemaVersion === undefined) {
    n.componentType ??= n.type
    delete n.type
    n.schemaVersion = SCHEMA_VERSION
  }
  if (typeof n.schemaVersion !== "number" || n.schemaVersion > SCHEMA_VERSION)
    errors.push(`Unsupported schemaVersion ${String(n.schemaVersion)}.`)
  if (!isValidId(n.id)) errors.push(`Invalid id ${JSON.stringify(n.id)}.`)
  for (const key of ["instanceId", "componentType", "role"])
    if (typeof n[key] !== "string" || !n[key]) errors.push(`${String(n.id)}: "${key}" is required.`)
  for (const key of ["capabilities", "actionIds", "aliases", "shortcuts"])
    if (
      n[key] !== undefined &&
      !(Array.isArray(n[key]) && (n[key] as unknown[]).every((v) => typeof v === "string"))
    )
      errors.push(`${String(n.id)}: "${key}" must be an array of strings.`)
  if (n.metadata !== undefined && (typeof n.metadata !== "object" || n.metadata === null))
    errors.push(`${String(n.id)}: "metadata" must be an object.`)
  else if (n.metadata)
    for (const key of Object.keys(n.metadata))
      if (sensitiveKey.test(key)) errors.push(`${String(n.id)}: metadata key "${key}" looks sensitive.`)
  return { node: errors.length ? null : (n as unknown as SemanticNode), errors }
}
