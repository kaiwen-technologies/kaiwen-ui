import { existsSync } from "node:fs"
import { expect, test } from "@playwright/test"
import { exampleIds, templates } from "./util.ts"

// Fonts differ between systems, so no images are committed. CI draws the base branch first and compares the change with it:
// `pnpm test:visual --update-snapshots` on the base, then `VISUAL_COMPARE=1 pnpm test:visual` on the change.
const frames = [
  ...templates.filter((t) => !t.id.startsWith("native/")).map((t) => `page/${t.id.replace("template/", "")}`),
  ...exampleIds.map((id) => `example/${id}`),
]
// These draw with WebGL, or change frames with a timer that a screenshot cannot stop.
const moving = new Set(["example/orb", "example/matrix"])

for (const frame of frames.filter((f) => !moving.has(f))) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${frame} ${colorScheme}`, async ({ page }, info) => {
      const name = `${frame.replace("/", "-")}-${colorScheme}.png`
      test.skip(
        !!process.env.VISUAL_COMPARE && !existsSync(info.snapshotPath(name)),
        "New, so there is nothing to compare with",
      )
      await page.clock.setFixedTime(new Date("2026-01-15T10:00:00Z"))
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
      await page.goto(`/frame/${frame}`)
      await expect(page.locator("#root > *").first()).toBeAttached()
      await page.waitForLoadState("networkidle")
      await page.evaluate(() => document.fonts.ready)
      await expect(page).toHaveScreenshot(name, {
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.002,
      })
    })
  }
}
