import { expect, test, type Page } from "@playwright/test"
import { layoutMistakes } from "./layout.ts"
import { exampleIds, templates, violations, watchErrors } from "./util.ts"

/** Says what is missing: an example that renders nothing to look at, or a chart or list without its marks. */
const emptiness = (page: Page) =>
  page
    .locator("[data-stage], #root")
    .last()
    .evaluate((stage) => {
      const seen = (e: Element) => {
        const { width, height } = e.getBoundingClientRect()
        return width >= 6 && height >= 6
      }
      const marks = [...stage.querySelectorAll("*")]
      if (
        !marks.some(
          (e) =>
            seen(e) &&
            (e.matches("svg, canvas, input, textarea, img, [data-slot=skeleton]") || e.textContent?.trim()),
        )
      )
        return "nothing visible"
      if (
        [...stage.querySelectorAll("[data-slot=chart]")].some(
          (c) => !c.querySelector("svg .recharts-layer path"),
        )
      )
        return "a chart without marks"
      if (
        [...stage.querySelectorAll("[role=tree]")].some(
          (t) => ![...t.querySelectorAll("[role=treeitem]")].some(seen),
        )
      )
        return "a tree without rows"
      return ""
    })
/** Every page and example, in both color schemes: it renders, logs no error, and passes the WCAG A and AA rules including contrast. */
const web = templates
  .filter((t) => !t.id.startsWith("native/"))
  .map((t) => `page/${t.id.replace("template/", "")}`)
for (const path of [...web, ...exampleIds.map((id) => `example/${id}`)]) {
  test(path, async ({ page }) => {
    const errors = watchErrors(page)
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" })
    await page.goto(`/frame/${path}`)
    await expect(page.locator("#root > *").first()).toBeAttached()
    await page.waitForLoadState("networkidle")
    if (path.startsWith("example/"))
      await expect.poll(() => emptiness(page), { message: "visible content" }).toBe("")
    expect.soft(await violations(page), "light").toEqual([])
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
    await expect(page.locator("html")).toHaveClass(/dark/)
    expect.soft(await violations(page), "dark").toEqual([])
    expect.soft(await layoutMistakes(page), "layout").toEqual([])
    await page.setViewportSize({ width: 375, height: 740 })
    await expect.poll(() => layoutMistakes(page), { message: "layout on a phone", timeout: 3000 }).toEqual([])
    if (path.startsWith("page/")) {
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), "page width on a phone")
        .toBeLessThanOrEqual(375)
    }
    expect(errors).toEqual([])
  })
}
for (const t of templates.filter((t) => t.id.startsWith("native/"))) {
  test(t.id, async ({ page }) => {
    const errors = watchErrors(page)
    await page.setViewportSize({ width: 390, height: 780 })
    await page.goto(`/mobile/index.html?screen=${t.id.replace("native/template/", "")}&locale=en&mode=light`)
    await expect(page.locator("#root")).toContainText(/\S/)
    await page.waitForLoadState("networkidle")
    expect(errors).toEqual([])
  })
}
