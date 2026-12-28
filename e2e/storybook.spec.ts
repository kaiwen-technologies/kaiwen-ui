import { existsSync, readFileSync } from "node:fs"
import { expect, test, type Page } from "@playwright/test"

// Runs the built Storybook: every item once, and every story with states, keyboard steps or an accessibility result.
const file = "apps/storybook/dist/index.json"
if (!existsSync(file)) throw new Error("Build Storybook first: pnpm --filter @kaiwen-ui/storybook build")
const settings = new Set(["Light", "Dark", "Compact", "Touch", "Turkish", "Right To Left", "Phone"])
const stories = Object.values(
  (
    JSON.parse(readFileSync(file, "utf8")) as {
      entries: Record<string, { id: string; title: string; name: string; type: string }>
    }
  ).entries,
).filter((s) => s.type === "story" && (s.title.startsWith("Foundations/") || !settings.has(s.name)))

interface Finished {
  storyId: string
  status: string
  reporters: {
    type: string
    status: string
    result?: { violations?: { id: string; nodes: { html: string }[] }[] }
  }[]
}
interface Channel {
  on: (event: string, run: (payload: unknown) => void) => void
  off: (event: string, run: (payload: unknown) => void) => void
  emit: (event: string, payload: unknown) => void
}

// Stories share one page per worker and switch as they do in the sidebar. A fresh page for each takes three times as long.
const run = test.extend<object, { preview: Page }>({
  preview: [
    async ({ browser }, use) => {
      const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" })
      await page.goto(`http://localhost:4102/iframe.html?id=${stories[0]!.id}&viewMode=story`)
      // Storybook reloads the page when a story is replaced before it finished.
      await page.waitForFunction(
        () =>
          !!(
            window as unknown as { __STORYBOOK_ADDONS_CHANNEL__?: { last: (event: string) => unknown } }
          ).__STORYBOOK_ADDONS_CHANNEL__?.last("storyFinished"),
      )
      await use(page)
      await page.close()
    },
    { scope: "worker" },
  ],
})
for (const story of stories) {
  run(`${story.title}/${story.name}`, async ({ preview }) => {
    const result = await preview.evaluate(
      (storyId) =>
        new Promise((resolve) => {
          const channel = (window as unknown as { __STORYBOOK_ADDONS_CHANNEL__: Channel })
            .__STORYBOOK_ADDONS_CHANNEL__
          const failures = [
            "storyThrewException",
            "playFunctionThrewException",
            "storyMissing",
            "storyErrored",
          ]
          const end = (value: unknown) => {
            channel.off("storyFinished", finished)
            failures.forEach((f) => channel.off(f, failed))
            resolve(value)
          }
          const failed = (error: unknown) =>
            end({
              status: "error",
              problems: [String((error as Error).message ?? JSON.stringify(error)).slice(0, 600)],
            })
          const finished = (payload: unknown) => {
            const done = payload as Finished
            if (done.storyId === storyId)
              end({
                status: done.status,
                problems: done.reporters.flatMap((r) =>
                  r.status === "passed"
                    ? []
                    : (r.result?.violations?.flatMap((v) =>
                        v.nodes.slice(0, 3).map((n) => `${v.id}: ${n.html.slice(0, 160)}`),
                      ) ?? [r.type]),
                ),
              })
          }
          channel.on("storyFinished", finished)
          failures.forEach((f) => channel.on(f, failed))
          // The first story is already on screen, so it is asked to render again.
          if (location.search.includes(`id=${storyId}&`)) channel.emit("forceRemount", { storyId })
          else channel.emit("setCurrentStory", { storyId, viewMode: "story" })
        }),
      story.id,
    )
    expect(result).toEqual({ status: "success", problems: [] })
  })
}
