import { describe, expect, it } from "vitest"
import {
  contrastRatio,
  contrastReport,
  defaultTheme,
  parseTheme,
  resolveTheme,
  serializeTheme,
  themeToCss,
  themeToNative,
  toHex,
  toOklch,
  validateTheme,
  densities,
} from "./index.ts"

describe("color", () => {
  it("round-trips hex through oklch", () => {
    for (const c of ["#1c1c1c", "#3465c4", "#ee7a82", "#ffffff", "#000000"]) expect(toHex(toOklch(c))).toBe(c)
  })
  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 1)
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1)
  })
})

describe("default theme", () => {
  for (const mode of ["light", "dark"] as const)
    for (const contrast of ["normal", "high"] as const)
      it(`meets contrast targets (${mode}, ${contrast})`, () => {
        expect(
          contrastReport(resolveTheme(defaultTheme, { mode, contrast })).filter((r) => !r.passes),
        ).toEqual([])
      })
  it("gives touch density accessible targets", () => {
    expect(densities.touch.control).toBeGreaterThanOrEqual(44)
    expect(densities.touch["menu-row"]).toBeGreaterThanOrEqual(44)
  })
})

describe("custom themes", () => {
  it("keeps accents readable in both modes", () => {
    for (const accent of ["#ffee00", "#0000aa", "#7c3aed"])
      for (const mode of ["light", "dark"] as const) {
        const t = resolveTheme({ ...defaultTheme, accent }, { mode })
        expect(contrastRatio(t.colors.brand, t.colors.background)).toBeGreaterThanOrEqual(4.5)
      }
  })
  it("removes motion when reduced", () => {
    expect(resolveTheme(defaultTheme, { mode: "dark", motion: "reduced" }).durations.drawer).toBe(0)
  })
  it("round-trips through JSON", () => {
    const theme = { ...defaultTheme, name: "Mine", radiusScale: 2 }
    expect(parseTheme(serializeTheme(theme)).theme).toEqual(theme)
  })
  it("reports invalid values", () => {
    const paths = validateTheme({
      schemaVersion: 1,
      name: "x",
      accent: "nope",
      radiusScale: 99,
      density: "huge",
      colors: { light: { background: "red;}", nothing: "#fff" } },
      typography: { sans: "x; } body { display:none" },
    })
      .filter((i) => i.severity === "error")
      .map((i) => i.path)
    expect(paths).toEqual(
      expect.arrayContaining([
        "accent",
        "radiusScale",
        "density",
        "colors.light.background",
        "colors.light.nothing",
        "typography.sans",
      ]),
    )
    expect(parseTheme("{").theme).toBeNull()
    expect(parseTheme('{"schemaVersion":1,"name":"x","colors":5}').theme).toBeNull()
  })
  it("warns, but does not fail, on low contrast", () => {
    const issues = validateTheme({
      schemaVersion: 1,
      name: "x",
      colors: { light: { "muted-foreground": "#cccccc" } },
    })
    expect(issues.length).toBeGreaterThan(0)
    expect(issues.every((i) => i.severity === "warning")).toBe(true)
  })
})

describe("outputs", () => {
  it("emits css for every mode and density", () => {
    const css = themeToCss(defaultTheme)
    for (const s of [
      ":root",
      ".dark",
      '[data-density="compact"]',
      '[data-contrast="high"]',
      "prefers-reduced-motion",
    ])
      expect(css).toContain(s)
  })
  it("emits hex colors for native", () => {
    const n = themeToNative(defaultTheme, { mode: "dark" })
    expect(n.density).toBe("touch")
    expect(Object.values(n.colors).every((c) => /^#[0-9a-f]{6,8}$/.test(c))).toBe(true)
  })
})
