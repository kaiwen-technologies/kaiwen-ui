import { expect, test } from "@playwright/test"
import { exampleIds, templates, violations, watchErrors } from "./util.ts"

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
    expect.soft(await violations(page), "light").toEqual([])
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })
    await expect(page.locator("html")).toHaveClass(/dark/)
    expect.soft(await violations(page), "dark").toEqual([])
    if (path.startsWith("page/")) {
      await page.setViewportSize({ width: 375, height: 740 })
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
