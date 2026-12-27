import { expect, test } from "@playwright/test"
import { exampleIds, templates } from "./util.ts"

// Fonts differ between systems, so no images are committed. CI draws the base branch first and compares the change with it:
// `pnpm test:visual --update-snapshots` on the base, then `pnpm test:visual` on the change.
const frames = [...templates.filter((t) => t.platforms.includes("web")).map((t) => `page/${t.id}`), ...exampleIds.map((id) => `example/${id}`)]
// These draw with WebGL or read the clock while they are open.
const moving = new Set(["example/orb"])

for (const frame of frames.filter((f) => !moving.has(f))) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${frame} ${colorScheme}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date("2026-01-15T10:00:00Z"))
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
      await page.goto(`/frame/${frame}`)
      await expect(page.locator("#root > *").first()).toBeAttached()
      await page.waitForLoadState("networkidle")
      await page.evaluate(() => document.fonts.ready)
      await expect(page).toHaveScreenshot(`${frame.replace("/", "-")}-${colorScheme}.png`, { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.002 })
    })
  }
}
