import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" })
  await page.goto("/studio")
})
const accent = (page: import("@playwright/test").Page) =>
  page.getByRole("textbox", { name: "Accent color value" })
const frame = (page: import("@playwright/test").Page) => page.frameLocator("iframe").first().locator("html")
const cssVar = (l: import("@playwright/test").Locator, name: string) =>
  l.evaluate((e, n) => getComputedStyle(e).getPropertyValue(n).trim(), name)

test("edits reach the preview, and undo and redo work", async ({ page }) => {
  await expect(frame(page).locator("h2").first()).toBeVisible()
  const before = await cssVar(frame(page), "--brand")
  await accent(page).fill("#8a2be2")
  await accent(page).press("Enter")
  await expect.poll(() => cssVar(frame(page), "--brand")).not.toBe(before)
  await page.getByRole("button", { name: "Undo" }).click()
  await expect.poll(() => cssVar(frame(page), "--brand")).toBe(before)
  await page.getByRole("button", { name: "Redo" }).click()
  await expect.poll(() => cssVar(frame(page), "--brand")).not.toBe(before)
  await page.getByRole("tab", { name: "Compare" }).click()
  await expect(page.getByText("colors.brand", { exact: true })).toBeVisible()
})
test("invalid colors are refused", async ({ page }) => {
  const before = await accent(page).inputValue()
  await accent(page).fill("red; } body { display: none")
  await expect(accent(page)).toHaveAttribute("aria-invalid", "true")
  await accent(page).press("Enter")
  await expect(accent(page)).toHaveValue(before)
})
test("sliders change sizes and report weak contrast", async ({ page }) => {
  await page.getByRole("button", { name: "Shape and space" }).click()
  const radius = page.getByRole("slider", { name: "Corner radius" })
  const before = await cssVar(frame(page), "--k-radius-md")
  await radius.focus()
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight")
  await expect.poll(() => cssVar(frame(page), "--k-radius-md")).not.toBe(before)
  await page.getByRole("button", { name: "Text, light" }).click()
  await page.getByRole("textbox", { name: "muted-foreground value", exact: true }).fill("#cccccc")
  await page.keyboard.press("Enter")
  await expect(page.getByText(/Contrast on background is/).first()).toBeVisible()
})
test("themes can be created, renamed, exported, imported and deleted", async ({ page }) => {
  const menu = (name: string) => page.getByRole("button", { name, exact: true }).click()
  await menu("Kaiwen")
  await page.getByRole("menuitem", { name: "New from Dense tool" }).click()
  await menu("Dense tool")
  await page.getByRole("menuitem", { name: "Rename" }).click()
  await page.getByRole("textbox", { name: "Name" }).fill("Night shift")
  await page.getByRole("button", { name: "Save" }).click()
  await page.getByRole("tab", { name: "Export" }).click()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download" }).click()
  const theme = JSON.parse(readFileSync(await (await download).path(), "utf8")) as {
    name: string
    density: string
  }
  expect(theme).toMatchObject({ name: "Night shift", density: "compact" })
  const output = page.getByRole("textbox", { name: "Exported theme" })
  for (const [format, part] of [
    ["css", "--background:"],
    ["tailwind", "@theme"],
    ["native", "#"],
    ["ts", "defineTheme("],
  ] as const) {
    await page.getByRole("combobox", { name: "Format" }).selectOption(format)
    await expect(output).toHaveValue(new RegExp(part.replace(/[()]/g, "\\$&")))
  }
  await page.getByRole("button", { name: "Import" }).click()
  await page
    .getByRole("textbox", { name: "Theme JSON" })
    .fill('{"schemaVersion":1,"name":"Bad","accent":"url(x)"}')
  await page.getByRole("dialog").getByRole("button", { name: "Import" }).click()
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("accent")
  await page
    .getByRole("textbox", { name: "Theme JSON" })
    .fill('{"schemaVersion":1,"name":"Moss","accent":"#2f6b3a"}')
  await page.getByRole("dialog").getByRole("button", { name: "Import" }).click()
  await menu("Moss")
  await page.getByRole("menuitem", { name: "Delete theme" }).click()
  await expect(page.getByRole("button", { name: "Moss", exact: true })).toHaveCount(0)
  await page.reload()
  await page.getByRole("button", { name: "Kaiwen", exact: true }).click()
  await expect(page.getByRole("menuitem", { name: "Night shift", exact: true })).toBeVisible()
})
test("mobile screens take the theme", async ({ page }) => {
  await accent(page).fill("#8a2be2")
  await accent(page).press("Enter")
  await page.getByRole("combobox", { name: "Preview" }).selectOption("mobile")
  await expect(page.frameLocator("iframe").locator("#root")).toContainText(/\S/)
  await expect
    .poll(() =>
      page
        .frameLocator("iframe")
        .locator("html")
        .evaluate((e) => getComputedStyle(e).getPropertyValue("--brand").trim().toLowerCase()),
    )
    .toBe("#8a2be2")
})
