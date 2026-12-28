import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import type { Page } from "@playwright/test"
import type { ManifestItem } from "@kaiwen/ui-manifest"

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js")
export const items = (
  JSON.parse(readFileSync("packages/manifest/src/generated/manifest.json", "utf8")) as {
    items: ManifestItem[]
  }
).items
export const templates = items.filter((i) => i.kind === "template")
export const exampleIds = [
  ...readFileSync("packages/examples/src/generated.ts", "utf8").matchAll(/^ {2}"([^"]+)": \(\)/gm),
].map((m) => m[1]!)

export function watchErrors(page: Page) {
  const errors: string[] = []
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300))
  })
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 300)))
  return errors
}
export async function violations(
  page: Page,
  options: { exclude?: string[]; rules?: Record<string, { enabled: boolean }> } = {},
) {
  await page.addScriptTag({ path: axe })
  return page.evaluate(async ({ exclude, rules }) => {
    // Colors in the middle of a transition are not what a reader sees.
    await Promise.race([
      new Promise((r) => setTimeout(r, 1000)),
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect?.getTiming().iterations !== Infinity)
          .map((a) => a.finished.catch(() => {})),
      ),
    ])
    // The mismatch rule is experimental in axe and reports days of a calendar, whose names contain the number shown.
    const run = (
      window as unknown as {
        axe: {
          run: (
            c: unknown,
            o: unknown,
          ) => Promise<{
            violations: { id: string; nodes: { html: string; any: { message: string }[] }[] }[]
          }>
        }
      }
    ).axe.run
    const result = await run(exclude?.length ? { exclude: exclude.map((e) => [e]) } : document, {
      rules: { "label-content-name-mismatch": { enabled: false }, ...rules },
      resultTypes: ["violations"],
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    })
    return result.violations.flatMap((v) =>
      v.nodes
        .slice(0, 4)
        .map((n) => `${v.id}: ${n.html.slice(0, 160)} ${n.any[0]?.message.slice(0, 200) ?? ""}`),
    )
  }, options)
}
