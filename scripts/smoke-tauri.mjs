// Drives a built Tauri starter on Windows through WebView2: node scripts/smoke-tauri.mjs <app.exe> <screenshot.png>
import { spawn } from "node:child_process"
import { chromium } from "@playwright/test"

const [exe, out] = process.argv.slice(2)
const child = spawn(exe, {
  env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=9333" },
})
let failed = false
const check = (name, ok) => {
  console.log(`${ok ? "ok    " : "failed"} ${name}`)
  failed ||= !ok
}
try {
  let browser
  for (let i = 0; i < 20 && !browser; i++) {
    await new Promise((r) => setTimeout(r, 500))
    browser = await chromium.connectOverCDP("http://127.0.0.1:9333").catch(() => undefined)
  }
  const page = browser.contexts()[0].pages()[0]
  const errors = []
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  page.on("pageerror", (e) => errors.push(e.message))
  await page.waitForSelector("[data-slot=activity-bar]")
  const controls = page.locator("[data-slot=window-titlebar] button")
  const before = await page.evaluate(() => window.outerWidth)
  await controls.nth(1).click()
  await page.waitForTimeout(700)
  check("title bar maximizes the window", (await page.evaluate(() => window.outerWidth)) > before)
  await page.getByRole("textbox").fill("Dune")
  await page.keyboard.press("Enter")
  check("page saves an entry", (await page.getByRole("listitem").count()) > 0)
  if (out) await page.screenshot({ path: out })
  check(`no console errors ${errors.join("; ")}`, !errors.length)
  await controls.nth(2).click()
  await new Promise((r) => setTimeout(r, 1000))
  check("title bar closes the window", child.exitCode !== null)
} finally {
  if (child.exitCode === null) child.kill()
}
process.exit(failed ? 1 : 0)
