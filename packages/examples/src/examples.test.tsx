import { act } from "@testing-library/react"
import axe from "axe-core"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { show } from "../../templates/src/test/suite.tsx"
import { examples } from "./generated.ts"

// Runs in jsdom, so layout, color and region checks are left to the browser tests.
const off = Object.fromEntries(
  [
    "color-contrast",
    "region",
    "landmark-one-main",
    "scrollable-region-focusable",
    "page-has-heading-one",
    "heading-order",
  ].map((id) => [id, { enabled: false }]),
)
// WebGL is not available in jsdom.
const skip = new Set(["orb"])
describe.each(Object.keys(examples).filter((id) => !skip.has(id)))("%s", (id) => {
  it("renders without errors or accessibility violations", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {})
    const Example = (await examples[id]!()).default
    const { container } = show(
      <React.StrictMode>
        <Example />
      </React.StrictMode>,
    )
    await act(async () => {})
    expect(container.querySelector("div > div > *")).toBeTruthy()
    const result = await axe.run(
      { include: [container], exclude: [['[data-slot="resizable-handle"]']] },
      { rules: off },
    )
    expect(
      result.violations
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 200)).join(" | ")}`)
        .join("\n"),
    ).toBe("")
    expect(errors.mock.calls.map((c) => c.map(String).join(" ").slice(0, 400)).join("\n")).toBe("")
  }, 30_000)
})
