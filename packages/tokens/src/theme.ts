import { contrastRatio, parseColor, readableOn } from "./color.ts"
import {
  darkColors,
  densities,
  durations,
  easings,
  elevation,
  fontSizes,
  fontStacks,
  fontWeights,
  highContrast,
  iconSizes,
  iconStroke,
  lightColors,
  lineHeights,
  radii,
  type ColorSet,
  type ColorToken,
  type Density,
  type DurationToken,
  type FontSizeToken,
  type MotionPreference,
  type RadiusToken,
  type SizeToken,
} from "./tokens.ts"

export type ThemeMode = "light" | "dark"
export type ThemeModePreference = ThemeMode | "system"

/** Serializable theme definition. Every field except `name` is optional and falls back to the default. */
export interface ThemeConfig {
  schemaVersion: 1
  name: string
  /** Shorthand that drives brand, focus ring and selection colors in both modes. */
  accent?: string
  colors?: { light?: Partial<ColorSet>; dark?: Partial<ColorSet> }
  typography?: { sans?: string; mono?: string; scale?: number; weight?: number; lineHeight?: number }
  icon?: { scale?: number; stroke?: number }
  density?: Density
  /** Per-size overrides, applied after the density table. */
  sizes?: Partial<Record<SizeToken, number>>
  radiusScale?: number
  spacingScale?: number
  shadows?: boolean
  motion?: { scale?: number; easing?: string }
}

export interface ResolveOptions {
  mode: ThemeMode
  density?: Density
  contrast?: "normal" | "high"
  motion?: MotionPreference
}

export interface ResolvedTheme {
  name: string
  mode: ThemeMode
  density: Density
  colors: ColorSet
  sizes: Record<SizeToken, number>
  fontSizes: Record<FontSizeToken, number>
  fontFamily: { sans: string; mono: string }
  fontWeights: { regular: number; medium: number; semibold: number }
  lineHeights: { tight: number; ui: number; content: number }
  radii: Record<RadiusToken, number>
  icons: Record<keyof typeof iconSizes, number>
  iconStroke: number
  spacingUnit: number
  durations: Record<DurationToken, number>
  easing: string
  shadows: Record<keyof typeof elevation, string>
}

export const defaultTheme: ThemeConfig = { schemaVersion: 1, name: "Kaiwen" }

const mapValues = <K extends string>(o: Record<K, number>, f: (v: number) => number) =>
  Object.fromEntries(Object.entries<number>(o).map(([k, v]) => [k, f(v)])) as Record<K, number>
const round = (v: number, step = 0.5) => Math.round(v / step) * step

/** Moves a color toward black/white until it reaches the ratio on the background. */
function ensureContrast(color: string, background: string, ratio: number): string {
  const c = parseColor(color)
  if (!c || contrastRatio(color, background) >= ratio) return color
  const target = readableOn(background) === "#ffffff" ? 1 : 0
  for (let t = 0.05; t < 1; t += 0.05) {
    const m = (v: number) =>
      Math.round((v + (target - v) * t) * 255)
        .toString(16)
        .padStart(2, "0")
    const next = `#${m(c.r)}${m(c.g)}${m(c.b)}`
    if (contrastRatio(next, background) >= ratio) return next
  }
  return readableOn(background)
}

export function resolveTheme(config: ThemeConfig, options: ResolveOptions): ResolvedTheme {
  const { mode, contrast = "normal", motion = "full" } = options
  const density = options.density ?? config.density ?? "comfortable"
  const base: ColorSet = {
    ...(mode === "dark" ? darkColors : lightColors),
    ...(contrast === "high" ? highContrast[mode] : {}),
  }
  const custom = config.colors?.[mode] ?? {}
  const colors: ColorSet = { ...base, ...custom }
  if (config.accent && parseColor(config.accent)) {
    const accent = ensureContrast(config.accent, colors.background, 4.5)
    if (!custom.brand) colors.brand = accent
    if (!custom["brand-foreground"]) colors["brand-foreground"] = readableOn(accent)
    if (!custom.ring) colors.ring = accent
    if (!custom["sidebar-ring"]) colors["sidebar-ring"] = accent
    if (!custom["chart-1"]) colors["chart-1"] = accent
  }
  const fontScale = (config.typography?.scale ?? 1) * (density === "touch" ? 1.12 : 1)
  const motionScale = motion === "full" ? (config.motion?.scale ?? 1) : 0
  const weight = config.typography?.weight ?? fontWeights.regular
  return {
    name: config.name,
    mode,
    density,
    colors,
    sizes: { ...densities[density], ...config.sizes },
    fontSizes: mapValues(fontSizes, (v) => round(v * fontScale)),
    fontFamily: {
      sans: config.typography?.sans ?? fontStacks.sans,
      mono: config.typography?.mono ?? fontStacks.mono,
    },
    fontWeights: {
      regular: weight,
      medium: Math.min(weight + 100, 900),
      semibold: Math.min(weight + 200, 900),
    },
    lineHeights: { ...lineHeights, ui: config.typography?.lineHeight ?? lineHeights.ui },
    radii: mapValues(radii, (v) => round(v * (config.radiusScale ?? 1))),
    icons: mapValues(iconSizes, (v) => round(v * (config.icon?.scale ?? 1))),
    iconStroke: config.icon?.stroke ?? iconStroke,
    spacingUnit: 4 * (config.spacingScale ?? 1),
    durations: mapValues(durations, (v) => Math.round(v * motionScale)),
    easing: config.motion?.easing ?? easings.out,
    shadows: config.shadows === false ? { none: "none", floating: "none", dialog: "none" } : { ...elevation },
  }
}

export interface ThemeIssue {
  severity: "error" | "warning"
  path: string
  message: string
}

const textPairs: [ColorToken, ColorToken, number][] = [
  ["foreground", "background", 4.5],
  ["foreground", "surface", 4.5],
  ["muted-foreground", "background", 4.5],
  ["muted-foreground", "muted", 4.5],
  ["subtle-foreground", "background", 4.5],
  ["subtle-foreground", "toolbar", 4.5],
  ["subtle-foreground", "surface-selected", 4.5],
  ["card-foreground", "card", 4.5],
  ["popover-foreground", "popover", 4.5],
  ["primary-foreground", "primary", 4.5],
  ["secondary-foreground", "secondary", 4.5],
  ["accent-foreground", "accent", 4.5],
  ["brand-foreground", "brand", 4.5],
  ["brand", "background", 4.5],
  ["destructive", "background", 4.5],
  ["success", "background", 4.5],
  ["warning", "background", 4.5],
  ["info", "background", 4.5],
  ["sidebar-foreground", "sidebar", 4.5],
  ["sidebar-accent-foreground", "sidebar-accent", 4.5],
  ["editor-gutter", "editor-background", 4.5],
  ["ring", "background", 3],
]

export function contrastReport(theme: ResolvedTheme) {
  return textPairs.map(([foreground, background, required]) => {
    const ratio = contrastRatio(theme.colors[foreground], theme.colors[background])
    return { foreground, background, required, ratio, passes: ratio >= required }
  })
}

const ranges: [string, (c: ThemeConfig) => number | undefined, number, number][] = [
  ["typography.scale", (c) => c.typography?.scale, 0.75, 2],
  ["typography.weight", (c) => c.typography?.weight, 100, 700],
  ["typography.lineHeight", (c) => c.typography?.lineHeight, 1, 2.5],
  ["icon.scale", (c) => c.icon?.scale, 0.75, 2],
  ["icon.stroke", (c) => c.icon?.stroke, 0.75, 3],
  ["radiusScale", (c) => c.radiusScale, 0, 4],
  ["spacingScale", (c) => c.spacingScale, 0.5, 2],
  ["motion.scale", (c) => c.motion?.scale, 0, 3],
]
const configKeys = [
  "schemaVersion",
  "name",
  "accent",
  "colors",
  "typography",
  "icon",
  "density",
  "sizes",
  "radiusScale",
  "spacingScale",
  "shadows",
  "motion",
]
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v)
/** Values end up inside generated CSS, so anything able to close a declaration is refused. */
const unsafeCss = /[;{}<>]|\/\*|url\s*\(|expression\s*\(/i

/** Structural errors plus contrast/platform warnings. Custom looks are allowed; only broken values are errors. */
export function validateTheme(input: unknown): ThemeIssue[] {
  const issues: ThemeIssue[] = []
  const error = (path: string, message: string) => issues.push({ severity: "error", path, message })
  const warn = (path: string, message: string) => issues.push({ severity: "warning", path, message })
  if (!isObject(input)) return [{ severity: "error", path: "", message: "Theme must be an object." }]
  if (input.schemaVersion !== 1) error("schemaVersion", "Expected schemaVersion 1.")
  if (typeof input.name !== "string" || !input.name.trim()) error("name", "A theme name is required.")
  for (const key of Object.keys(input))
    if (!configKeys.includes(key)) warn(key, "Unknown property is ignored.")
  for (const key of ["colors", "typography", "icon", "sizes", "motion"]) {
    if (input[key] !== undefined && !isObject(input[key])) error(key, "Expected an object.")
  }
  if (issues.some((i) => i.severity === "error")) return issues
  const config = input as unknown as ThemeConfig
  if (config.accent !== undefined && (typeof config.accent !== "string" || !parseColor(config.accent)))
    error("accent", "Not a valid hex or oklch() color.")
  for (const mode of ["light", "dark"] as const) {
    const set = config.colors?.[mode]
    if (set === undefined) continue
    if (!isObject(set)) {
      error(`colors.${mode}`, "Expected an object.")
      continue
    }
    for (const [token, value] of Object.entries(set)) {
      if (!(token in lightColors)) error(`colors.${mode}.${token}`, "Unknown color token.")
      else if (typeof value !== "string" || !parseColor(value))
        error(`colors.${mode}.${token}`, "Not a valid hex or oklch() color.")
    }
  }
  for (const [path, get, min, max] of ranges) {
    const v = get(config)
    if (v !== undefined && !(typeof v === "number" && v >= min && v <= max))
      error(path, `Must be a number between ${min} and ${max}.`)
  }
  if (config.density !== undefined && !(config.density in densities)) error("density", "Unknown density.")
  for (const [key, v] of Object.entries(config.sizes ?? {})) {
    if (!(key in densities.compact)) error(`sizes.${key}`, "Unknown size token.")
    else if (typeof v !== "number" || !(v >= 0 && v <= 200))
      error(`sizes.${key}`, "Must be a number between 0 and 200.")
    else if (key === "control" && v < 24) warn(`sizes.${key}`, "Below the 24px WCAG 2.2 minimum target size.")
  }
  for (const [path, v] of [
    ["typography.sans", config.typography?.sans],
    ["typography.mono", config.typography?.mono],
    ["motion.easing", config.motion?.easing],
  ] as const) {
    if (v !== undefined && (typeof v !== "string" || unsafeCss.test(v)))
      error(path, "Contains characters that are not allowed in a CSS value.")
  }
  if (
    config.motion?.easing &&
    !/^(linear|ease(-in|-out|-in-out)?|cubic-bezier\([\d.,\s-]+\))$/.test(config.motion.easing)
  )
    warn("motion.easing", "React Native supports only linear, ease and cubic-bezier() easings.")
  if (issues.some((i) => i.severity === "error")) return issues
  for (const mode of ["light", "dark"] as const) {
    for (const row of contrastReport(resolveTheme(config, { mode }))) {
      if (!row.passes)
        warn(
          `colors.${mode}.${row.foreground}`,
          `Contrast on ${row.background} is ${row.ratio.toFixed(2)}:1, below ${row.required}:1.`,
        )
    }
  }
  return issues
}

export function parseTheme(json: string): { theme: ThemeConfig | null; issues: ThemeIssue[] } {
  let value: unknown
  try {
    value = JSON.parse(json)
  } catch {
    return { theme: null, issues: [{ severity: "error", path: "", message: "Invalid JSON." }] }
  }
  const issues = validateTheme(value)
  return { theme: issues.some((i) => i.severity === "error") ? null : (value as ThemeConfig), issues }
}

export const serializeTheme = (theme: ThemeConfig) => JSON.stringify(theme, null, 2)

export function defineTheme(theme: Omit<ThemeConfig, "schemaVersion">): ThemeConfig {
  return { schemaVersion: 1, ...theme }
}
