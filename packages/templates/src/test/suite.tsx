import { ThemeProvider, TooltipProvider } from "@kaiwen-ui/web"
import { LocaleProvider } from "@kaiwen-ui/core"
import { act, cleanup, render } from "@testing-library/react"
import axe from "axe-core"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { templates } from "../catalog.ts"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
export const show = (node: React.ReactNode, locale = "en") =>
  render(
    <LocaleProvider locale={locale}>
      <ThemeProvider defaultMode="light">
        <TooltipProvider>
          <div style={{ height: 800 }}>{node}</div>
        </TooltipProvider>
      </ThemeProvider>
    </LocaleProvider>,
  )
/** One worker per slice: every template is rendered in two languages and audited. */
export const auditTemplates = (index: number, total: number) =>
  describe.each(templates.filter((_, i) => i % total === index).map((t) => [t.id, t] as const))(
    "%s",
    (_, entry) => {
      it("renders in English and Turkish without errors or accessibility violations", async () => {
        const errors = vi.spyOn(console, "error").mockImplementation(() => {})
        const Page = (await entry.load()).default
        const { container, unmount } = show(<Page />)
        await act(async () => {})
        const english = container.textContent
        expect(container.querySelector("*")).toBeTruthy()
        const result = await axe.run(
          { include: [container], exclude: [['[data-slot="resizable-handle"]']] },
          {
            rules: {
              "color-contrast": { enabled: false },
              region: { enabled: false },
              "landmark-one-main": { enabled: false },
              "scrollable-region-focusable": { enabled: false },
            },
          },
        )
        expect(
          result.violations
            .map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(" | ")}`)
            .join("\n"),
        ).toBe("")
        unmount()
        const tr = show(<Page />, "tr")
        await act(async () => {})
        expect(tr.container.textContent).not.toBe(english)
        expect(
          errors.mock.calls
            .map((c) => String(c[0]).slice(0, 300) + String(c[1] ?? "").slice(0, 100))
            .join("\n"),
        ).toBe("")
      }, 60_000)
    },
  )
