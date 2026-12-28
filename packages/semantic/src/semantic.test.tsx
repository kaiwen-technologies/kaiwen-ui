import { act, render, screen } from "@testing-library/react"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import { z } from "zod"
import * as s from "./index.ts"
import { bindNavigation } from "./native.ts"
import { elementFor, highlightNode, observeFocus } from "./web.ts"

const node = (id: string, extra: Partial<s.SemanticNodeInput> = {}): s.SemanticNodeInput => ({
  id,
  instanceId: `i-${id}`,
  componentType: "Button",
  role: "button",
  ...extra,
})
const tick = () => act(async () => {})

describe("nodes", () => {
  it("indexes, updates and removes without leaving entries behind", () => {
    const store = s.createSemanticStore()
    const off = store.registerNode(node("a", { capabilities: ["save"], pageId: "p" }))
    store.registerNode(node("b", { parentId: "i-a" }))
    expect(store.findNodes({ capability: "save", pageId: "p" }).map((n) => n.id)).toEqual(["a"])
    expect(store.getAncestors("i-b").map((n) => n.id)).toEqual(["a"])
    store.updateNode("i-a", { capabilities: ["open"] })
    expect(store.findNodes({ capability: "save" })).toEqual([])
    off()
    expect(store.findNodes({ capability: "open" })).toEqual([])
    expect(store.getRuntimeTree().map((n) => n.id)).toEqual(["b"])
    expect(store.size).toBe(1)
  })
  it("ignores the late cleanup of a replaced registration", () => {
    const store = s.createSemanticStore()
    const old = store.registerNode(node("a"))
    const off = store.registerNode(node("a"))
    old()
    expect(store.size).toBe(1)
    off()
    expect(store.size).toBe(0)
  })
  it("batches notifications, filters them and skips no-op updates", async () => {
    const store = s.createSemanticStore()
    const all = vi.fn()
    const pages = vi.fn()
    store.subscribe(all)
    store.subscribe(pages, { types: ["page.registered"] })
    for (let i = 0; i < 50; i++) store.registerNode(node(`n${i}`))
    await tick()
    expect(all).toHaveBeenCalledOnce()
    expect(pages).not.toHaveBeenCalled()
    store.updateNode("i-n1", { label: undefined })
    await tick()
    expect(all).toHaveBeenCalledOnce()
  })
  it("bounds history", () => {
    const store = s.createSemanticStore({ historyLimit: 10 })
    for (let i = 0; i < 100; i++) store.registerNode(node(`n${i}`))
    expect(store.getHistory()).toHaveLength(10)
    expect(store.getHistory().at(-1)).toMatchObject({ nodeId: "n99" })
    expect(s.createSemanticStore({ historyLimit: 0 }).getHistory()).toEqual([])
  })
  it("keeps only plain, non-sensitive metadata", () => {
    const cycle: Record<string, unknown> = { ok: 1 }
    cycle.self = cycle
    const store = s.createSemanticStore()
    store.registerNode(
      node("a", {
        metadata: {
          variant: "ghost",
          password: "x",
          apiKey: "x",
          accessToken: "x",
          value: "typed text",
          el: document.body,
          fn() {},
          react: <div />,
          nested: { clipboard: "x", size: 2 },
          cycle,
        },
      }),
    )
    const out = store.getNode("i-a")!.metadata!
    expect(Object.keys(out).sort()).toEqual(["cycle", "nested", "variant"])
    expect(out.nested).toEqual({ size: 2 })
    expect(() => JSON.stringify(store.getSnapshot())).not.toThrow()
  })
  it("validates and migrates external nodes", () => {
    expect(s.validateNode({ id: "a", instanceId: "1", type: "Button", role: "button" }).node).toMatchObject({
      schemaVersion: 1,
      componentType: "Button",
    })
    expect(
      s.validateNode({ id: "bad id", instanceId: "", componentType: "x", role: "y", metadata: { token: 1 } })
        .errors,
    ).toHaveLength(3)
    expect(
      s.validateNode({ schemaVersion: 99, id: "a", instanceId: "1", componentType: "x", role: "y" }).node,
    ).toBeNull()
    expect(() => s.createSemanticStore().registerNode(node("no spaces"))).toThrow(/Invalid semantic id/)
  })
})

describe("pages", () => {
  it("builds a sorted tree, survives cycles and restores shadowed pages", () => {
    const store = s.createSemanticStore()
    store.registerPage({ id: "root", title: "Root", order: 2 })
    store.registerPage({ id: "child", title: "Child", parentId: "root" })
    store.registerPage({ id: "x", title: "X", parentId: "y" })
    store.registerPage({ id: "y", title: "Y", parentId: "x" })
    const off = store.registerPage({ id: "root", title: "Shadow", order: 2 })
    expect(store.getPage("root")?.title).toBe("Shadow")
    off()
    expect(store.getPage("root")?.title).toBe("Root")
    const flat = (l: s.ApplicationTreeNode[]): string[] => l.flatMap((p) => [p.id, ...flat(p.children)])
    expect(flat(store.getApplicationTree()).sort()).toEqual(["child", "root", "x", "y"])
  })
  it("navigates only where allowed", async () => {
    const go = vi.fn()
    const store = s.createSemanticStore({ hasPermission: (p) => p === "read" })
    store.registerPage({ id: "docs", title: "Docs", permissions: ["read"], navigate: go })
    store.registerPage({ id: "admin", title: "Admin", permissions: ["admin"], navigate: go })
    expect(await store.navigate("docs", { id: "1" })).toBe(true)
    expect(await store.navigate("admin")).toBe(false)
    expect(go).toHaveBeenCalledExactlyOnceWith({ id: "1" })
  })
})

describe("actions", () => {
  const external: s.ActionSource = { type: "external" }
  it("validates parameters and returns structured results with undo", async () => {
    const store = s.createSemanticStore()
    const undo = vi.fn()
    store.registerAction({
      id: "doc.rename",
      label: "Rename",
      parameters: z.object({ name: z.string().min(1) }),
      execute: ({ name }) => name.toUpperCase(),
      undo,
    })
    expect(await store.execute("doc.rename", { name: "" })).toMatchObject({
      status: "error",
      code: "invalid-parameters",
    })
    const ok = await store.execute<string>("doc.rename", { name: "a" })
    expect(ok).toMatchObject({ status: "success", value: "A" })
    if (ok.status === "success") await ok.undo!()
    expect(undo).toHaveBeenCalledWith({ name: "a" }, "A")
  })
  it("hides unexposed actions from untrusted callers", async () => {
    const run = vi.fn()
    const store = s.createSemanticStore()
    store.registerAction({ id: "a", label: "A", execute: run })
    store.registerAction({ id: "b", label: "B", exposed: true, execute: run })
    expect(await store.execute("a", undefined, { source: external })).toMatchObject({ code: "not-found" })
    expect(await store.execute("b", { sneaky: 1 }, { source: external })).toMatchObject({
      code: "invalid-parameters",
    })
    expect(run).not.toHaveBeenCalled()
  })
  it("refuses destructive actions without confirmation", async () => {
    const run = vi.fn()
    const confirm = vi.fn(() => false)
    const action = { id: "d", label: "Delete", effect: "destructive", execute: run } as const
    const bare = s.createSemanticStore()
    bare.registerAction(action)
    expect(await bare.execute("d")).toMatchObject({ code: "confirmation-required" })
    const store = s.createSemanticStore({ confirm })
    store.registerAction(action)
    expect(await store.execute("d")).toMatchObject({ code: "declined" })
    expect(run).not.toHaveBeenCalled()
    confirm.mockReturnValue(true)
    expect(await store.execute("d")).toMatchObject({ status: "success" })
  })
  it("rechecks availability after the user confirmed", async () => {
    let available = true
    const run = vi.fn()
    const store = s.createSemanticStore({
      confirm: () => {
        available = false
        return true
      },
    })
    store.registerAction({ id: "d", label: "D", confirm: true, available: () => available, execute: run })
    expect(await store.execute("d")).toMatchObject({ code: "unavailable" })
    expect(run).not.toHaveBeenCalled()
  })
  it("checks permissions and authorization", async () => {
    const store = s.createSemanticStore({
      hasPermission: () => false,
      authorize: () => {
        throw new Error("down")
      },
    })
    store.registerAction({ id: "p", label: "P", permissions: ["x"], execute() {} })
    store.registerAction({ id: "q", label: "Q", execute() {} })
    expect(await store.execute("p")).toMatchObject({ code: "forbidden" })
    expect(await store.execute("q")).toMatchObject({ code: "forbidden", message: "down" })
  })
  it("times out, cancels and reports failures", async () => {
    const store = s.createSemanticStore()
    const never = () => new Promise(() => {})
    store.registerAction({ id: "slow", label: "Slow", timeoutMs: 5, execute: never })
    store.registerAction({ id: "wait", label: "Wait", execute: never })
    store.registerAction({
      id: "boom",
      label: "Boom",
      execute: () => {
        throw new Error("bad")
      },
    })
    expect(await store.execute("slow")).toMatchObject({ code: "timeout" })
    const pending = store.execute("wait")
    await vi.waitFor(() => expect(store.getAction("wait")!.running).toBe(1))
    store.cancel("wait")
    expect(await pending).toMatchObject({ status: "cancelled" })
    expect(store.getAction("wait")!.running).toBe(0)
    expect(await store.execute("wait", undefined, { signal: AbortSignal.abort() })).toMatchObject({
      status: "cancelled",
    })
    expect(await store.execute("boom")).toMatchObject({ code: "failed", message: "bad" })
    expect(store.getHistory().filter((e) => e.type === "action.failed")).toHaveLength(2)
  })
})

describe("resolveAction", () => {
  const list = [
    { id: "doc.open", label: "Open document", aliases: ["Belge aç"], keywords: ["file"] },
    { id: "doc.close", label: "Close document" },
    { id: "app.settings", label: "Settings" },
  ].map((a) => ({ ...a, available: true, undoable: false, running: 0 }))
  it("resolves exact ids, labels, aliases and translations", () => {
    expect(s.resolveAction("doc.open", list)).toMatchObject({
      status: "resolved",
      action: { id: "doc.open" },
    })
    expect(s.resolveAction("OPEN DOCUMENT!", list)).toMatchObject({ status: "resolved" })
    expect(s.resolveAction("BELGE AÇ", list, { locale: "tr" })).toMatchObject({
      status: "resolved",
      action: { id: "doc.open" },
    })
    expect(s.resolveAction("ayarlar", list, { labels: { "app.settings": "Ayarlar" } })).toMatchObject({
      status: "resolved",
      action: { id: "app.settings" },
    })
  })
  it("returns candidates instead of guessing", () => {
    expect(s.resolveAction("document", list)).toMatchObject({
      status: "ambiguous",
      candidates: [{ action: { id: "doc.close" } }, { action: { id: "doc.open" } }],
    })
    expect(s.resolveAction("setings", list).status).toBe("none")
    expect(s.resolveAction("setings", list, { fuzzy: true })).toMatchObject({
      status: "ambiguous",
      candidates: [{ match: "fuzzy" }],
    })
  })
})

describe("bridge", () => {
  const setup = (options: Partial<s.RuntimeBridgeOptions> = {}) => {
    const run = vi.fn(() => "done")
    const store = s.createSemanticStore({ confirm: () => false })
    store.registerPage({ id: "docs", title: "Docs" })
    store.registerPage({ id: "secret", title: "Secret" })
    store.registerNode(node("save", { pageId: "docs" }))
    store.registerNode(node("vault", { pageId: "secret" }))
    store.registerAction({ id: "save", label: "Save", exposed: true, execute: run })
    store.registerAction({ id: "wipe", label: "Wipe", exposed: true, effect: "destructive", execute: run })
    store.registerAction({ id: "hidden", label: "Hidden", execute: run })
    const audit = vi.fn()
    return {
      run,
      audit,
      bridge: s.createRuntimeBridge(store, {
        capabilities: ["runtime-tree", "actions", "execute"],
        authorize: (c) => c === "ok",
        scope: { pageIds: ["docs"] },
        onAudit: audit,
        ...options,
      }),
    }
  }
  it("authorizes, scopes and never bypasses app policy", async () => {
    const { bridge, run, audit } = setup()
    expect(await bridge.handle({ id: 1, method: "listActions" }, "bad")).toMatchObject({
      error: { code: "unauthorized" },
    })
    expect(await bridge.handle({ id: 2, method: "getApplicationTree" }, "ok")).toMatchObject({
      error: { code: "forbidden" },
    })
    expect(await bridge.handle({ id: 3, method: "constructor" }, "ok")).toMatchObject({
      error: { code: "invalid-request" },
    })
    expect(await bridge.handle({ id: 4, method: "getRuntimeTree" }, "ok")).toMatchObject({
      result: [{ id: "save" }],
    })
    expect(
      await bridge.handle({ id: 5, method: "executeAction", params: { actionId: "hidden" } }, "ok"),
    ).toMatchObject({ result: { code: "not-found" } })
    expect(
      await bridge.handle({ id: 6, method: "executeAction", params: { actionId: "wipe" } }, "ok"),
    ).toMatchObject({ result: { code: "declined" } })
    expect(run).not.toHaveBeenCalled()
    expect(
      await bridge.handle({ id: 7, method: "executeAction", params: { actionId: "save" } }, "ok"),
    ).toMatchObject({ result: { status: "success", value: "done" } })
    expect(audit).toHaveBeenCalledTimes(7)
    bridge.close()
    expect(await bridge.handle({ id: 8, method: "hello" }, "ok")).toMatchObject({ error: { code: "closed" } })
  })
  it("limits the request rate", async () => {
    const { bridge } = setup({ rateLimit: 2 })
    for (let i = 0; i < 2; i++) await bridge.handle({ id: i, method: "hello" }, "ok")
    expect(await bridge.handle({ id: 3, method: "hello" }, "ok")).toMatchObject({
      error: { code: "rate-limited" },
    })
  })
})

describe("react", () => {
  const Button = s.withSemantic((p: React.ComponentProps<"button">) => <button {...p} />, {
    type: "Button",
    role: "button",
  })
  it("registers through StrictMode with page and region ancestry, and cleans up", async () => {
    const store = s.createSemanticStore()
    const App = ({ label = "Save" }: { label?: string }) => (
      <React.StrictMode>
        <s.SemanticUIProvider store={store} windowId="main">
          <s.SemanticPage id="docs" title="Docs">
            <s.SemanticRegion id="docs.toolbar">
              <Button semanticId="docs.save" semanticAction="save">
                {label}
              </Button>
            </s.SemanticRegion>
          </s.SemanticPage>
          <s.SemanticBoundary>
            <Button semanticId="private">Private</Button>
          </s.SemanticBoundary>
        </s.SemanticUIProvider>
      </React.StrictMode>
    )
    const view = render(<App />)
    expect(store.getRuntimeTree()).toMatchObject([
      {
        id: "docs",
        children: [
          {
            id: "docs.toolbar",
            children: [
              { id: "docs.save", label: "Save", pageId: "docs", windowId: "main", actionIds: ["save"] },
            ],
          },
        ],
      },
    ])
    expect(store.getActivePage()?.id).toBe("docs")
    expect(store.size).toBe(3)
    expect(screen.getByText("Private").hasAttribute("data-semantic-instance")).toBe(false)
    view.rerender(<App label="Store" />)
    expect(store.findNodes({ id: "docs.save" })[0]?.label).toBe("Store")
    view.unmount()
    expect(store.size).toBe(0)
    expect(store.getActivePage()).toBeNull()
    expect(store.getApplicationTree()).toEqual([])
  })
  it("is inert when disabled and passes no semantic props to the DOM", () => {
    const seen = vi.fn()
    const Probe = () => {
      seen(s.useSemanticStore(), s.useSemanticTree())
      s.useSemanticAction({ id: "x", label: "X", execute() {} })
      return null
    }
    render(
      <s.SemanticUIProvider enabled={false}>
        <Button semanticId="a">A</Button>
        <Probe />
      </s.SemanticUIProvider>,
    )
    expect(seen).toHaveBeenCalledWith(null, [])
    expect(screen.getByRole("button").outerHTML).toBe("<button>A</button>")
  })
  it("calls the latest action callback without re-registering, and re-renders selectors only on change", async () => {
    const store = s.createSemanticStore()
    const calls: number[] = []
    const renders = vi.fn()
    const Act = ({ n }: { n: number }) => {
      s.useSemanticAction({ id: "a", label: "A", execute: () => void calls.push(n) })
      return null
    }
    const Count = React.memo(() => {
      renders(
        s.useSemanticSelector(
          React.useCallback((x: s.SemanticStore) => x.findNodes({ role: "button" }).length, []),
          0,
        ),
      )
      return null
    })
    const App = ({ n }: { n: number }) => (
      <s.SemanticUIProvider store={store}>
        <Act n={n} />
        <Count />
      </s.SemanticUIProvider>
    )
    const view = render(<App n={1} />)
    view.rerender(<App n={2} />)
    await store.execute("a")
    expect(calls).toEqual([2])
    expect(store.getHistory().filter((e) => e.type === "action.registered")).toHaveLength(1)
    const before = renders.mock.calls.length
    await act(async () => void store.registerNode(node("t", { role: "textbox" })))
    expect(renders).toHaveBeenCalledTimes(before)
    await act(async () => void store.registerNode(node("b")))
    expect(renders).toHaveBeenLastCalledWith(1)
  })
  it("tracks focus and highlights rendered nodes", () => {
    const store = s.createSemanticStore()
    render(
      <s.SemanticUIProvider store={store}>
        <Button semanticId="a">A</Button>
      </s.SemanticUIProvider>,
    )
    const off = observeFocus(store)
    act(() => screen.getByRole("button").focus())
    const focused = store.getFocused()!
    expect(focused).toMatchObject({ id: "a", state: { focused: true } })
    expect(elementFor(focused.instanceId)).toBe(screen.getByRole("button"))
    const remove = highlightNode(focused.instanceId)!
    expect(document.querySelector("[data-semantic-highlight]")).not.toBeNull()
    remove()
    expect(document.querySelector("[data-semantic-highlight]")).toBeNull()
    act(() => screen.getByRole("button").blur())
    expect(store.getFocused()).toBeNull()
    off()
  })
  it("builds the application tree when a page descends from a cycle", () => {
    const store = s.createSemanticStore()
    store.registerPage({ id: "x", title: "X", parentId: "y" })
    store.registerPage({ id: "y", title: "Y", parentId: "x" })
    store.registerPage({ id: "child", title: "Child", parentId: "x" })
    const tree = store.getApplicationTree()
    expect(tree.map((p) => p.id)).toEqual(["x", "y"])
    expect(tree[0]!.children.map((p) => p.id)).toEqual(["child"])
  })
  it("reports the registration that comes back into effect", async () => {
    const store = s.createSemanticStore()
    const offPage = store.registerPage({ id: "home", title: "First" })
    const offShadow = store.registerPage({ id: "home", title: "Second" })
    const action = (label: string) => ({ id: "save", label, execute: () => {} })
    store.registerAction(action("First"))
    const offAction = store.registerAction(action("Second"))
    expect(store.getApplicationTree()[0]!.title).toBe("Second")
    const events: string[] = []
    await Promise.resolve()
    store.subscribe((batch) => events.push(...batch.map((e) => e.type)))
    offShadow()
    expect(store.getApplicationTree()[0]!.title).toBe("First")
    offAction()
    expect(store.findActions({})[0]!.label).toBe("First")
    offPage()
    await Promise.resolve()
    expect(events).toEqual(["page.registered", "action.registered", "page.unregistered"])
  })
  it("keeps a page that was registered twice as the same object", () => {
    const store = s.createSemanticStore()
    const page = { id: "home", title: "Home" }
    const off = store.registerPage(page)
    store.registerPage(page)
    off()
    expect(store.getPage("home")).toBeDefined()
  })
  it("follows native navigation state", () => {
    const store = s.createSemanticStore()
    let route = "home"
    let listener = () => {}
    store.registerPage({ id: "home", title: "Home" })
    store.registerPage({ id: "chat", title: "Chat" })
    const off = bindNavigation(store, {
      addListener: (_, l) => {
        listener = l
        return () => {}
      },
      getCurrentRoute: () => ({ name: route }),
    })
    route = "chat"
    listener()
    expect(store.getActivePage()?.id).toBe("chat")
    off()
    expect(store.getActivePage()).toBeNull()
  })
})
