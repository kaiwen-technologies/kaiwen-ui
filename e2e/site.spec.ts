import { expect, test, type Locator } from "@playwright/test"
import { layoutMistakes } from "./layout.ts"
import { items, violations, watchErrors } from "./util.ts"

test("every documentation page opens without errors", async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto("/components")
  await expect(page.locator("main h1")).toBeVisible()
  const links = await page
    .locator("aside nav a")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href")!))
  expect(links.length).toBeGreaterThan(20)
  for (const link of links) {
    // The Studio uses the whole window and keeps the navigation behind its button.
    if (!(await page.locator("aside").isVisible())) await page.goBack()
    await page.locator(`aside a[href="${link}"]`).first().click()
    await expect(page.locator("main h1").first()).toBeAttached()
    await expect(page.locator("main h1", { hasText: "Page not found" })).toHaveCount(0)
  }
  expect(errors).toEqual([])
})
test("every catalog item has a page", async ({ page }) => {
  test.slow()
  const errors = watchErrors(page)
  await page.goto("/components")
  for (const item of items.filter((i) => i.kind !== "template" && i.kind !== "starter")) {
    await page.evaluate((path) => {
      history.pushState(null, "", path)
      dispatchEvent(new PopStateEvent("popstate"))
    }, `/components/${item.id}`)
    await expect(page.locator("main h1").first(), item.id).toHaveText(item.name)
  }
  expect(errors).toEqual([])
})
for (const path of [
  "/",
  "/docs/theming",
  "/foundations/colors",
  "/foundations/density",
  "/components",
  "/components/button",
  "/templates",
  "/templates/ai-chat",
  "/api",
  "/studio",
  "/performance",
]) {
  test(`accessible: ${path}`, async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
      await page.goto(path)
      await expect(page.locator("main h1").first()).toBeAttached()
      await page.waitForLoadState("networkidle")
      expect.soft(await violations(page, { exclude: ["iframe"] }), colorScheme).toEqual([])
    }
  })
}
test("search opens with the keyboard and leads to a component", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("main h1")).toBeVisible()
  await page.keyboard.press("Control+k")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.type("data table")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/components\/data-table$/)
  await expect(page.locator("main h1")).toHaveText("Data Table")
})
test("theme, density and language apply and are remembered", async ({ page }) => {
  await page.goto("/components/button")
  const button = page.getByRole("button", { name: "Save changes" })
  const before = (await button.boundingBox())!.height
  const open = () => page.getByRole("button", { name: /Display settings|Görünüm ayarları/ }).click()
  await open()
  await page.getByRole("menuitemradio", { name: "Dark" }).click()
  await open()
  await page.getByRole("menuitemradio", { name: "Compact" }).click()
  await open()
  await page.getByRole("menuitemradio", { name: "Türkçe" }).click()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await expect.poll(async () => (await button.boundingBox())!.height).toBeLessThan(before)
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await expect(page.locator("html")).toHaveAttribute("lang", "tr")
  await expect(page.getByRole("heading", { name: "Kurulum" })).toBeVisible()
})
test("right-to-left mirrors the page", async ({ page }) => {
  await page.goto("/components")
  await page.getByRole("button", { name: "Display settings" }).click()
  await page.getByRole("menuitemradio", { name: "العربية" }).click()
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl")
  const nav = (await page.locator("aside").boundingBox())!
  expect(nav.x).toBeGreaterThan(600)
})
test("skip link and phone navigation", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("main h1")).toBeVisible()
  await page.keyboard.press("Tab")
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("main")).toBeFocused()
  await page.setViewportSize({ width: 375, height: 700 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.getByRole("button", { name: "Open navigation" }).click()
  await page.getByRole("dialog").getByRole("link", { name: "Templates", exact: true }).click()
  await expect(page).toHaveURL(/\/templates$/)
  await expect(page.getByRole("dialog")).toHaveCount(0)
})
test("a template preview follows the theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/templates/admin-dashboard")
  await page.getByRole("button", { name: "Display settings" }).click()
  await page.getByRole("menuitemradio", { name: "Dark" }).click()
  await expect(page.frameLocator("iframe").locator("html")).toHaveClass(/dark/)
})
test("the Studio shows a page at phone width", async ({ page }) => {
  await page.goto("/studio")
  await page.getByRole("radio", { name: "Phone width" }).click()
  await expect(page.locator("iframe").first()).toHaveCSS("width", "390px")
})
test("web components have a web preview and mobile components a phone", async ({ page }) => {
  await page.goto("/components/button")
  const preview = page.getByRole("region", { name: "Preview" })
  await expect(preview.getByRole("button", { name: "Save changes" })).toBeVisible()
  await expect(preview.getByRole("radio", { name: /width/ })).toHaveCount(0)
  await page.goto("/components/native/button")
  await expect(preview.locator("[data-slot=device-frame]")).toHaveCount(1)
})
test("the home page showcase takes a color and hands it to the Studio", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Create project" })
  const color = (l: Locator) => l.evaluate((e) => getComputedStyle(e).backgroundColor)
  const outside = page.getByRole("link", { name: "Get started" })
  const before = [await color(button), await color(outside)]
  await page.getByRole("radio", { name: "Green" }).click()
  // The showcase changes, the page around it does not.
  await expect.poll(() => color(button)).not.toBe(before[0])
  expect(await color(outside)).toBe(before[1])
  expect(await layoutMistakes(page)).toEqual([])
  await page.getByRole("button", { name: "Continue in Theme Studio" }).click()
  await expect(page).toHaveURL(/\/studio$/)
  await expect(page.getByRole("button", { name: /From the home page/ })).toBeVisible()
})
test("overlays trap and return focus", async ({ page }) => {
  await page.goto("/frame/example/dialog")
  const trigger = page.getByRole("button", { name: "Rename" })
  await trigger.click()
  const dialog = page.getByRole("dialog", { name: "Rename workspace" })
  await expect(dialog).toBeVisible()
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab")
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

for (const { id, examples: list } of items.filter((i) => i.examples))
  test(`further examples of ${id}`, async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto(`/components/${id}`)
    const examples = page.locator("section").filter({ has: page.locator("h2", { hasText: /^Examples$/ }) })
    await expect(examples.locator("[data-stage]")).toHaveCount(list!.length)
    await expect(examples.locator("[data-stage] > :not([data-slot=spinner])").first()).toBeVisible()
    await page.waitForLoadState("networkidle")
    expect(await violations(page, { exclude: ["iframe"] })).toEqual([])
    expect(errors).toEqual([])
  })
test("the navigation sheet keeps its close button clear of the items", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 700 })
  await page.goto("/studio")
  await page.getByRole("button", { name: "Open navigation" }).click()
  const sheet = page.getByRole("dialog")
  const close = (await sheet.getByRole("button", { name: "Close" }).boundingBox())!
  const first = (await sheet.getByRole("link", { name: "Theme Studio" }).boundingBox())!
  expect(close.y + close.height).toBeLessThanOrEqual(first.y)
})
test("popups of an example are not cut off by its box", async ({ page }) => {
  await page.goto("/components/navigation-menu")
  const preview = page.getByRole("region", { name: "Preview" })
  await preview.getByRole("button", { name: "Product" }).click()
  await preview.getByRole("link", { name: /Sync/ }).click({ trial: true })
})
test("a phone preview is as tall as its content", async ({ page }) => {
  await page.goto("/components/native/alert")
  await expect
    .poll(async () => (await page.locator("[data-slot=device-frame]").boundingBox())?.height ?? 1000)
    .toBeLessThan(500)
})
for (const [path, width, open] of [
  ["example/voice-picker", 900, "[role=combobox]"],
  ["example/model-selector", 900, "[role=combobox]"],
  ["page/notes-workspace", 600, "button[aria-label=Sidebar]"],
  ["example/settings-window-layout", 390, "button[aria-label='Settings sections']"],
] as const)
  test(`an opened list or panel is laid out well: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.setViewportSize({ width, height: 760 })
    await page.goto(`/frame/${path}`)
    await page.locator(open).first().click()
    await expect(page.locator("[role=dialog], [role=listbox]").first()).toBeVisible()
    await expect.poll(() => layoutMistakes(page), { timeout: 3000 }).toEqual([])
  })

test("a page scrolls inside the content only", async ({ page }) => {
  for (const path of ["/", "/docs/getting-started"]) {
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.getByRole("link", { name: "GitHub", exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0)
  }
})

test.describe("in Turkish", () => {
  test.use({ locale: "tr-TR" })
  test("guides and component pages are translated", async ({ page }) => {
    await page.goto("/docs/localization")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Çeviri ve diller")
    await expect(page.getByRole("heading", { name: "Sağdan sola" })).toBeVisible()
    await expect(page.locator("article pre").first()).toHaveCSS("border-top-width", "0px")
    await page.goto("/components/voice-picker")
    await expect(page.getByText("Önizlemeli, aranabilir ses listesi.")).toBeVisible()
  })
})
test("a page has its own title and description before scripts run", async ({ request }) => {
  const html = await (await request.get("/components/voice-picker")).text()
  expect(html).toContain("<title>Voice Picker - Kaiwen UI</title>")
  expect(html).toContain('og:description" content="Searchable list of voices with previews."')
})
