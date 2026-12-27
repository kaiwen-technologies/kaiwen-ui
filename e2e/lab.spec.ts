import { expect, test } from "@playwright/test"
import { watchErrors } from "./util.ts"

test("every benchmark runs and cleans up", async ({ page }) => {
  test.slow()
  const errors = watchErrors(page)
  await page.goto("/performance")
  await page.waitForFunction(() => !!(window as unknown as { kaiwenLab?: object }).kaiwenLab)
  const report = await page.evaluate(async () => {
    const lab = (
      window as unknown as {
        kaiwenLab: {
          run: (
            o: object,
          ) => Promise<{
            results: { id: string; median: number }[]
            frames: { motion: string; frames: number }[]
          }>
        }
      }
    ).kaiwenLab
    return lab.run({
      suites: ["component", "layout", "data", "audio", "semantic"],
      sizes: [100],
      samples: 1,
      frames: true,
    })
  })
  expect([...new Set(report.results.map((r) => r.id.split("/")[0]))].sort()).toEqual([
    "audio",
    "component",
    "data",
    "layout",
    "semantic",
  ])
  expect(report.results.length).toBeGreaterThanOrEqual(30)
  for (const r of report.results) expect(r.median, r.id).toBeGreaterThanOrEqual(0)
  expect(report.frames.every((f) => f.frames > 10)).toBe(true)
  expect(await page.locator("body > div[inert]").count()).toBe(0)
  expect(errors).toEqual([])
})
test("results can be compared with a saved run", async ({ page }) => {
  test.slow()
  await page.goto("/performance")
  for (const name of ["Components", "Layout", "Animation frames"])
    await page.getByRole("checkbox", { name }).click()
  await page.getByRole("checkbox", { name: "Audio" }).click()
  await page.getByRole("button", { name: "Run" }).click()
  await expect(page.getByRole("table", { name: "Results" })).toContainText("audio/waveform-1000", {
    timeout: 60_000,
  })
  await page.getByRole("button", { name: "Use as baseline" }).click()
  await expect(page.getByRole("columnheader", { name: "Change" })).toBeVisible()
  await page.getByRole("tab", { name: "Bundle size" }).click()
  await expect(page.getByRole("table", { name: "Bundle sizes" })).toContainText("@kaiwen/ui")
})
