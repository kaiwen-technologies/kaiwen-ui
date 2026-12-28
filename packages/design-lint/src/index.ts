import { manifest } from "@kaiwen-ui/manifest"
import type { ESLint, Linter } from "eslint"
import parser from "@typescript-eslint/parser"
import { rules, type RuleName } from "./rules.ts"

export { rules, type RuleName }
type Severity = "off" | "warn" | "error"
type RuleSet = Partial<Record<RuleName, Severity | [Severity, unknown]>>

const visual = [
  "no-hardcoded-colors",
  "no-dark-colors",
  "spacing-scale",
  "type-scale",
  "radius-scale",
  "shadow-tokens",
  "motion-tokens",
  "no-decoration",
  "icon-size",
  "icon-stroke",
  "density-height",
  "logical-direction",
] as const satisfies readonly RuleName[]
const structure = ["valid-variant", "public-imports"] as const satisfies readonly RuleName[]
const accessible = [
  "icon-button-name",
  "form-label",
  "dialog-title",
  "no-nested-interactive",
  "click-keyboard",
  "no-positive-tabindex",
] as const satisfies readonly RuleName[]
const semantic = [
  "semantic-id",
  "semantic-required",
  "semantic-action",
  "semantic-sensitive",
] as const satisfies readonly RuleName[]
const each = (names: readonly RuleName[], severity: Severity): RuleSet =>
  Object.fromEntries(names.map((n) => [n, severity]))

const recommended: RuleSet = {
  ...each(visual, "warn"),
  ...each(structure, "error"),
  ...each(accessible, "error"),
  "no-deprecated": "warn",
}
const strict: RuleSet = {
  ...each(visual, "error"),
  ...each(structure, "error"),
  ...each(accessible, "error"),
  "no-deprecated": "error",
  "prefer-components": "error",
  "no-hardcoded-strings": "error",
}
export const presets = {
  recommended,
  strict,
  web: { ...recommended, "platform-imports": ["error", { platform: "web" }] },
  desktop: { ...recommended, "platform-imports": ["error", { platform: "desktop" }] },
  // Raw HTML, density classes and DOM roles do not exist in React Native.
  native: {
    ...recommended,
    "density-height": "off",
    "click-keyboard": "off",
    "logical-direction": "error",
    "platform-imports": ["error", { platform: "native" }],
  },
  semantic: each(semantic, "error"),
} satisfies Record<string, RuleSet>
export type PresetName = keyof typeof presets

export const plugin = {
  meta: { name: "@kaiwen-ui/design-lint", version: manifest.version },
  rules,
} satisfies ESLint.Plugin
/** Flat config entry for ESLint. Spread it or list it in `eslint.config.js`. */
export function preset(
  name: PresetName,
  overrides: RuleSet = {},
  files: string[] = ["**/*.{jsx,tsx}"],
): Linter.Config {
  const merged = { ...presets[name], ...overrides }
  return {
    name: `kaiwen/${name}`,
    files,
    plugins: { kaiwen: plugin },
    languageOptions: { parser: parser as Linter.Parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: Object.fromEntries(
      Object.entries(merged).map(([k, v]) => [`kaiwen/${k}`, v]),
    ) as Linter.RulesRecord,
  }
}
export const configs = Object.fromEntries(
  (Object.keys(presets) as PresetName[]).map((n) => [n, preset(n)]),
) as Record<PresetName, Linter.Config>

/** Stylelint config for handwritten CSS: colors, shadows and durations come from custom properties. */
export const stylelint = {
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": [
      "rgb",
      "rgba",
      "hsl",
      "hsla",
      "linear-gradient",
      "radial-gradient",
      "conic-gradient",
    ],
    "declaration-property-value-disallowed-list": {
      "/^transition|^animation/": ["/\\b\\d+m?s\\b/"],
      "box-shadow": ["/^(?!var\\(|none|inherit)/"],
      "/^(margin|padding|border)-(left|right)/": ["/./"],
    },
  },
}
const all: ESLint.Plugin & { configs: typeof configs } = { ...plugin, configs }
export default all
