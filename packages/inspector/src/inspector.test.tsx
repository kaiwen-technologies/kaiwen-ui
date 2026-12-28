import { ThemeProvider, TooltipProvider } from "@kaiwen-ui/web"
import { compareCatalogs, LocaleProvider } from "@kaiwen-ui/core"
import { createSemanticStore, SemanticUIProvider } from "@kaiwen-ui/semantic"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { describe, expect, it, vi } from "vitest"
import {
  auditDesign,
  createProfiler,
  Inspector,
  inspectorMessages,
  ProfiledTree,
  type InspectorProps,
} from "./index.ts"

function setup(props: InspectorProps = {}, enabled = true) {
  const store = createSemanticStore()
  const run = vi.fn(() => "ok")
  store.registerPage({ id: "docs", title: "Documents", navigate: () => void run() })
  store.registerPage({ id: "docs.edit", title: "Editor", parentId: "docs" })
  store.registerNode({
    id: "docs.save",
    instanceId: "n1",
    role: "button",
    label: "Save",
    metadata: { password: "hunter2", variant: "ghost" },
  })
  store.registerAction({ id: "save", label: "Save document", exposed: true, execute: run })
  store.registerAction({ id: "private", label: "Private action", execute: run })
  const view = render(
    <LocaleProvider locale="en">
      <ThemeProvider>
        <TooltipProvider>
          <SemanticUIProvider store={store} enabled={enabled}>
            <Inspector {...props} />
          </SemanticUIProvider>
        </TooltipProvider>
      </ThemeProvider>
    </LocaleProvider>,
  )
  return { store, run, ...view }
}
const tab = (name: string) => userEvent.click(screen.getByRole("tab", { name }))

describe("Inspector", () => {
  it("shows both trees and never shows sensitive metadata", async () => {
    const { container } = setup()
    expect(screen.getByRole("treeitem", { name: /Editor/ })).toBeTruthy()
    await userEvent.click(screen.getByRole("treeitem", { name: /Documents/ }))
    expect((screen.getByRole("button", { name: "Go to page" }) as HTMLButtonElement).disabled).toBe(true)
    await tab("Runtime")
    await userEvent.click(screen.getByRole("treeitem", { name: /Save/ }))
    expect(container.textContent).toContain("ghost")
    expect(container.textContent).not.toContain("hunter2")
    const r = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    })
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
  })
  it("cannot run actions by default", async () => {
    setup({ defaultTab: "actions" })
    await userEvent.click(screen.getByRole("button", { name: /Save document/ }))
    expect(screen.queryByRole("button", { name: "Run action" })).toBeNull()
  })
  it("runs exposed actions when allowed, but still not private ones", async () => {
    const { run } = setup({ defaultTab: "actions", allowActions: true })
    await userEvent.click(screen.getByRole("button", { name: /Private action/ }))
    await userEvent.click(screen.getByRole("button", { name: "Run action" }))
    await screen.findByText(/not-found/)
    expect(run).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: /Save document/ }))
    await userEvent.type(screen.getByRole("textbox"), "nope")
    await userEvent.click(screen.getByRole("button", { name: "Run action" }))
    screen.getByText("This is not valid JSON.")
    await userEvent.clear(screen.getByRole("textbox"))
    await userEvent.click(screen.getByRole("button", { name: "Run action" }))
    await screen.findByText(/"success"/)
    expect(run).toHaveBeenCalledOnce()
  })
  it("streams events and renders tokens and performance", async () => {
    const { store } = setup({ defaultTab: "events" })
    await act(async () => void store.registerPage({ id: "late", title: "Late" }))
    const first = screen.getAllByRole("listitem")[0]!
    within(first).getByText("late")
    await tab("Tokens")
    screen.getByText("foreground / background")
    await tab("Performance")
    screen.getByText("Registered nodes")
  })
  it("explains itself when semantics are off", () => {
    setup({}, false)
    screen.getByText("Semantics are disabled for this app.")
  })
  it("has complete Turkish messages", () => {
    expect(compareCatalogs(inspectorMessages.en, inspectorMessages.tr)).toEqual({
      missing: [],
      extra: [],
      placeholderMismatch: [],
    })
  })
})

describe("audits", () => {
  it("reports off-token values, unnamed controls and dangling semantics", () => {
    const { container } = render(
      <div>
        <button style={{ borderRadius: "17px", color: "#ff0000" }} />
        <button style={{ borderRadius: "5px" }}>Fine</button>
        <p style={{ fontSize: "17px" }}>Odd</p>
      </div>,
    )
    const store = createSemanticStore()
    store.registerNode({ id: "a", instanceId: "1", actionIds: ["ghost"] })
    store.registerNode({ id: "a", instanceId: "2" })
    expect(
      auditDesign(container, store)
        .map((f) => f.rule)
        .sort(),
    ).toEqual(["accessible-name", "font-size", "inline-color", "radius", "semantic-action", "semantic-id"])
  })
  it("runs axe on demand", async () => {
    setup({ defaultTab: "accessibility" })
    screen.getByText("Not run yet.")
    await userEvent.click(screen.getByRole("button", { name: "Run audit" }))
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/problem/), { timeout: 5000 })
  })
  it("counts commits", () => {
    const profiler = createProfiler()
    render(
      <ProfiledTree profiler={profiler}>
        <p>x</p>
      </ProfiledTree>,
    )
    expect(profiler.get().commits).toBe(1)
  })
})
