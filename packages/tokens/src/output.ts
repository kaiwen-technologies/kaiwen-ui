import { toHex, toOklch } from "./color.ts"
import { resolveTheme, type ResolvedTheme, type ThemeConfig } from "./theme.ts"
import { densities, type ColorToken, type Density } from "./tokens.ts"

const rem = (px: number) => `${Number((px / 16).toFixed(4))}rem`

export function colorVars(theme: ResolvedTheme): Record<string, string> {
  return Object.fromEntries(Object.entries(theme.colors).map(([k, v]) => [`--${k}`, toOklch(v)]))
}
export function sizeVars(theme: ResolvedTheme): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(theme.sizes)) out[`--k-${k}`] = rem(v)
  for (const [k, v] of Object.entries(theme.fontSizes)) out[`--k-text-${k}`] = rem(v)
  return out
}
export function baseVars(theme: ResolvedTheme): Record<string, string> {
  const out: Record<string, string> = {
    "--k-font-sans": theme.fontFamily.sans,
    "--k-font-mono": theme.fontFamily.mono,
    "--k-leading-ui": String(theme.lineHeights.ui),
    "--k-leading-content": String(theme.lineHeights.content),
    "--k-icon-stroke": String(theme.iconStroke),
    "--k-space": rem(theme.spacingUnit),
    "--k-ease": theme.easing,
    "--k-shadow-floating": theme.shadows.floating,
    "--k-shadow-dialog": theme.shadows.dialog,
  }
  for (const [k, v] of Object.entries(theme.fontWeights)) out[`--k-weight-${k}`] = String(v)
  for (const [k, v] of Object.entries(theme.radii)) out[`--k-radius-${k}`] = `${v}px`
  for (const [k, v] of Object.entries(theme.icons)) out[`--k-icon-${k}`] = rem(v)
  for (const [k, v] of Object.entries(theme.durations)) out[`--k-duration-${k}`] = `${v}ms`
  return out
}

/** All CSS variables for a resolved theme; usable as inline style on a scoped provider. */
export const themeVars = (theme: ResolvedTheme) => ({
  ...colorVars(theme),
  ...sizeVars(theme),
  ...baseVars(theme),
})

const block = (selector: string, vars: Record<string, string>) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n")}\n}\n`

/** Stylesheet covering both modes, all densities, high contrast and reduced motion for one theme. */
export function themeToCss(config: ThemeConfig, scope = ""): string {
  const at = (mode: "light" | "dark", extra = {}) => resolveTheme(config, { mode, ...extra })
  const root = scope || ":root"
  const dark = scope ? `${scope}.dark, .dark ${scope}` : ".dark"
  const parts = [
    block(root, { ...themeVars(at("light")), "color-scheme": "light" }),
    block(dark, { ...colorVars(at("dark")), "color-scheme": "dark" }),
    block(`${scope}[data-contrast="high"]`, colorVars(at("light", { contrast: "high" }))),
    block(`${scope}.dark[data-contrast="high"]`, colorVars(at("dark", { contrast: "high" }))),
  ]
  for (const density of Object.keys(densities) as Density[])
    parts.push(block(`${scope}[data-density="${density}"]`, sizeVars(at("light", { density }))))
  const still = Object.fromEntries(
    Object.entries(baseVars(at("light", { motion: "reduced" }))).filter(([k]) =>
      k.startsWith("--k-duration"),
    ),
  )
  parts.push(block(`${scope}[data-motion="reduced"], ${scope}[data-motion="none"]`, still))
  parts.push(
    `@media (prefers-reduced-motion: reduce) {\n${block(`${root}:not([data-motion="full"])`, still)}}\n`,
  )
  return parts.join("\n")
}

/** Tailwind v4 theme mapping. Values reference the CSS variables, so it is theme-independent. */
export function tailwindTheme(colors: readonly ColorToken[]): string {
  const lines = colors.map((c) => `  --color-${c}: var(--${c});`)
  for (const s of ["2xs", "xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl"]) {
    lines.push(`  --text-${s}: var(--k-text-${s});`, `  --text-${s}--line-height: var(--k-leading-ui);`)
  }
  for (const r of ["xs", "sm", "md", "lg", "xl"]) lines.push(`  --radius-${r}: var(--k-radius-${r});`)
  lines.push(
    "  --font-sans: var(--k-font-sans);",
    "  --font-mono: var(--k-font-mono);",
    "  --font-weight-normal: var(--k-weight-regular);",
    "  --font-weight-medium: var(--k-weight-medium);",
    "  --font-weight-semibold: var(--k-weight-semibold);",
    "  --spacing: var(--k-space);",
    "  --shadow-floating: var(--k-shadow-floating);",
    "  --shadow-dialog: var(--k-shadow-dialog);",
    "  --default-transition-duration: var(--k-duration-hover);",
    "  --default-transition-timing-function: var(--k-ease);",
    "  --ease-out: var(--k-ease);",
  )
  return `@theme inline {\n${lines.join("\n")}\n}\n`
}

/** Plain-number, hex-color theme for React Native, which has no OKLCH or rem support. */
export function themeToNative(config: ThemeConfig, options: Parameters<typeof resolveTheme>[1]) {
  const t = resolveTheme(config, { density: "touch", ...options })
  return {
    ...t,
    colors: Object.fromEntries(
      Object.entries(t.colors).map(([k, v]) => [k, toHex(v)]),
    ) as ResolvedTheme["colors"],
  }
}
export type NativeTheme = ReturnType<typeof themeToNative>

export function themeToTypeScript(config: ThemeConfig): string {
  const { schemaVersion: _, ...rest } = config
  return `import { defineTheme } from "@kaiwen-ui/tokens"\n\nexport const theme = defineTheme(${JSON.stringify(rest, null, 2)})\n`
}
export function themeToNativeSource(config: ThemeConfig): string {
  const both = {
    light: themeToNative(config, { mode: "light" }),
    dark: themeToNative(config, { mode: "dark" }),
  }
  return `export const theme = ${JSON.stringify(both, null, 2)} as const\n`
}

/** Variables for one native theme: hex colors and px sizes, which is what React Native can parse. */
export function nativeVars(theme: ResolvedTheme): Record<string, string | number> {
  const out: Record<string, string | number> = {}
  for (const [k, v] of Object.entries(theme.colors)) out[`--${k}`] = toHex(v)
  for (const [k, v] of Object.entries(theme.sizes)) out[`--k-${k}`] = `${v}px`
  for (const [k, v] of Object.entries(theme.fontSizes)) out[`--k-text-${k}`] = `${v}px`
  for (const [k, v] of Object.entries(theme.radii)) out[`--k-radius-${k}`] = `${v}px`
  for (const [k, v] of Object.entries(theme.icons)) out[`--k-icon-${k}`] = `${v}px`
  for (const [k, v] of Object.entries(theme.fontWeights)) out[`--k-weight-${k}`] = String(v)
  return {
    ...out,
    "--k-space": `${theme.spacingUnit}px`,
    "--k-leading-ui": String(theme.lineHeights.ui),
    "--k-leading-content": String(theme.lineHeights.content),
    "--k-shadow-floating": theme.shadows.floating,
    "--k-shadow-dialog": theme.shadows.dialog,
  }
}
/** Uniwind stylesheet with a light and a dark theme at touch density. */
export function themeToNativeCss(config: ThemeConfig): string {
  const variant = (mode: "light" | "dark") =>
    `    @variant ${mode} {\n${Object.entries(nativeVars(resolveTheme(config, { density: "touch", mode })))
      .map(([k, v]) => `      ${k}: ${v};`)
      .join("\n")}\n    }`
  return `@layer theme {\n  :root {\n${variant("light")}\n${variant("dark")}\n  }\n}\n`
}
