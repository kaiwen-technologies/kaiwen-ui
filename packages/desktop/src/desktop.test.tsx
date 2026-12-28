import { createMemoryStorage, LocaleProvider } from "@kaiwen-ui/core"
import { TooltipProvider } from "@kaiwen-ui/web"
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import * as React from "react"
import { describe, expect, it, vi } from "vitest"
import * as d from "./index.ts"

const wrap = (node: React.ReactNode) =>
  render(
    <LocaleProvider defaultLocale="en">
      <TooltipProvider>{node}</TooltipProvider>
    </LocaleProvider>,
  )
async function expectAccessible(el: Element) {
  const r = await axe.run(el, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } })
  expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
}
const key = (k: Partial<KeyboardEvent>) =>
  ({
    key: "",
    code: "",
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    ...k,
  }) as KeyboardEvent

describe("shortcuts", () => {
  it("normalizes", () => {
    expect(d.normalizeShortcut("shift+mod+p", false)).toBe("Ctrl+Shift+P")
    expect(d.normalizeShortcut("mod+k", true)).toBe("Meta+K")
    expect(d.normalizeShortcut("ctrl++", false)).toBe("Ctrl++")
  })
  it("reads events across layouts", () => {
    expect(d.shortcutFromEvent(key({ key: "å", code: "KeyA", altKey: true }))).toBe("Alt+A")
    expect(d.shortcutFromEvent(key({ key: "!", code: "Digit1", shiftKey: true, ctrlKey: true }))).toBe(
      "Ctrl+Shift+1",
    )
    expect(d.shortcutFromEvent(key({ key: "Shift" }))).toBeNull()
  })
  it("ignores plain keys while typing but not modified ones", () => {
    const plain = vi.fn()
    const mod = vi.fn()
    const Host = () => {
      d.useShortcuts([
        { keys: "n", run: plain },
        { keys: "Ctrl+N", run: mod },
      ])
      return <input />
    }
    render(<Host />)
    const input = screen.getByRole("textbox")
    fireEvent.keyDown(input, { key: "n", code: "KeyN" })
    fireEvent.keyDown(input, { key: "n", code: "KeyN", ctrlKey: true })
    fireEvent.keyDown(document.body, { key: "n", code: "KeyN" })
    expect(plain).toHaveBeenCalledOnce()
    expect(mod).toHaveBeenCalledOnce()
  })
  it("records and validates", async () => {
    const onChange = vi.fn()
    wrap(
      <d.ShortcutRecorder
        onValueChange={onChange}
        validate={(s) => (s === "Ctrl+S" ? "Taken" : undefined)}
      />,
    )
    const button = screen.getByRole("button")
    await userEvent.click(button)
    fireEvent.keyDown(button, { key: "s", code: "KeyS", ctrlKey: true })
    screen.getByText("Taken")
    fireEvent.keyDown(button, { key: "j", code: "KeyJ", ctrlKey: true })
    expect(onChange).toHaveBeenCalledExactlyOnceWith("Ctrl+J")
  })
})

describe("window", () => {
  const tauri = () => {
    let maximized = false
    const resized = new Set<() => void>()
    return {
      win: {
        minimize: vi.fn(async () => {}),
        close: vi.fn(async () => {}),
        startDragging: vi.fn(async () => {}),
        toggleMaximize: vi.fn(async () => {
          maximized = !maximized
          resized.forEach((f) => f())
        }),
        isMaximized: async () => maximized,
        isFullscreen: async () => false,
        isFocused: async () => true,
        onResized: async (f: () => void) => {
          resized.add(f)
          return () => void resized.delete(f)
        },
        onFocusChanged: async () => () => {},
      } satisfies d.TauriWindowLike,
      resized,
    }
  }
  it("drives a Tauri window and unsubscribes", async () => {
    const { win, resized } = tauri()
    const adapter = d.createTauriAdapter(win, { platform: "windows" })
    const view = wrap(
      <d.WindowProvider adapter={adapter}>
        <d.WindowTitlebar title="App" />
      </d.WindowProvider>,
    )
    await waitFor(() => expect(resized.size).toBe(1))
    await userEvent.click(screen.getByRole("button", { name: "Maximize" }))
    await screen.findByRole("button", { name: "Restore" })
    fireEvent.pointerDown(screen.getByText("App"), { button: 0 })
    expect(win.startDragging).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole("button", { name: "Close window" }))
    expect(win.close).toHaveBeenCalledOnce()
    view.unmount()
    expect(resized.size).toBe(0)
  })
  it("bridges Electron and labels simulated controls", async () => {
    const bridge = {
      platform: "darwin",
      getState: async () => ({ maximized: false, fullscreen: false, focused: true }),
      onState: () => () => {},
      minimize: vi.fn(),
      toggleMaximize: vi.fn(),
      close: vi.fn(),
    }
    expect(d.createElectronAdapter(bridge).platform).toBe("macos")
    wrap(<d.WindowControls />)
    expect(screen.getByRole("button", { name: "Minimize" }).title).toContain("do not affect a real window")
  })
})

describe("tabs", () => {
  const Host = ({ onOrder }: { onOrder?: (ids: string[]) => void }) => {
    const w = d.useWorkspaceTabs([
      { id: "a", title: "A" },
      { id: "b", title: "B", dirty: true },
      { id: "c", title: "C" },
    ])
    return (
      <d.WorkspaceTabs
        tabs={w.tabs}
        value={w.value}
        onValueChange={w.setValue}
        onClose={w.close}
        onReorder={(t) => {
          w.setTabs(t)
          onOrder?.(t.map((x) => x.id))
        }}
      />
    )
  }
  it("moves focus, reorders, closes and activates the neighbor", async () => {
    const onOrder = vi.fn()
    const { container } = wrap(<Host onOrder={onOrder} />)
    screen.getByRole("tab", { name: "A" }).focus()
    await userEvent.keyboard("{ArrowRight}")
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: /B/ }))
    await userEvent.keyboard("{Control>}{Shift>}{ArrowRight}{/Shift}{/Control}")
    expect(onOrder).toHaveBeenCalledWith(["a", "c", "b"])
    screen.getByText("B moved to position 3 of 3")
    screen.getByRole("tab", { name: "A" }).focus()
    await userEvent.keyboard("{Delete}")
    expect(screen.getByRole("tab", { name: "C" }).getAttribute("aria-selected")).toBe("true")
    await expectAccessible(container)
  })
})

describe("tree", () => {
  const nodes: d.TreeNode[] = [
    {
      id: "src",
      name: "src",
      children: [
        { id: "a", name: "a.ts" },
        { id: "lib", name: "lib", children: [{ id: "x", name: "x.ts" }] },
      ],
    },
    { id: "readme", name: "README.md" },
  ]
  it("supports keyboard navigation, type-ahead and selection", async () => {
    const onSelect = vi.fn()
    const { container } = wrap(<d.TreeView nodes={nodes} onSelect={onSelect} />)
    screen.getByRole("treeitem", { name: "src" }).focus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: "a.ts" })))
    await userEvent.keyboard("{Enter}")
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: "a" }))
    await userEvent.keyboard("r")
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: "README.md" })),
    )
    await expectAccessible(container)
  })
  it("renames with F2 and cancels with Escape", async () => {
    const onRename = vi.fn()
    wrap(<d.TreeView nodes={nodes} onRename={onRename} />)
    screen.getByRole("treeitem", { name: "README.md" }).focus()
    await userEvent.keyboard("{F2}")
    await userEvent.clear(screen.getByRole("textbox"))
    await userEvent.type(screen.getByRole("textbox"), "NOTES.md{Enter}")
    expect(onRename).toHaveBeenCalledExactlyOnceWith("readme", "NOTES.md")
  })
  it("refuses to drop a folder into its own descendant", () => {
    const onMove = vi.fn()
    wrap(<d.TreeView nodes={nodes} onMove={onMove} defaultExpanded={["src", "lib"]} />)
    const dataTransfer = { setData() {}, effectAllowed: "" }
    fireEvent.dragStart(screen.getByRole("treeitem", { name: "src" }), { dataTransfer })
    fireEvent.drop(screen.getByRole("treeitem", { name: "lib" }), { dataTransfer })
    expect(onMove).not.toHaveBeenCalled()
    fireEvent.dragStart(screen.getByRole("treeitem", { name: "README.md" }), { dataTransfer })
    fireEvent.drop(screen.getByRole("treeitem", { name: "lib" }), { dataTransfer })
    expect(onMove).toHaveBeenCalledExactlyOnceWith("readme", "lib")
  })
  it("highlights with Turkish casing and nests headings", () => {
    const { container } = render(
      <LocaleProvider locale="tr">
        <d.SearchHighlight text="Işık ırmak" query="IŞIK" />
      </LocaleProvider>,
    )
    expect(container.querySelector("mark")?.textContent).toBe("Işık")
    expect(
      d
        .headingsToTree([
          { id: "1", text: "A", level: 1 },
          { id: "2", text: "B", level: 2 },
          { id: "3", text: "C", level: 1 },
        ])
        .map((n) => n.children?.length ?? 0),
    ).toEqual([1, 0])
  })
})

describe("layout", () => {
  it("persists and rejects corrupt layouts", () => {
    const storage = createMemoryStorage()
    const first = renderHook(() => d.useWorkspaceLayout({ storage }))
    act(() => first.result.current.update({ primaryWidth: 300 }))
    expect(renderHook(() => d.useWorkspaceLayout({ storage })).result.current.layout.primaryWidth).toBe(300)
    storage.set("kaiwen-workspace", '{"primaryWidth":"wide"}')
    expect(renderHook(() => d.useWorkspaceLayout({ storage })).result.current.layout.primaryWidth).toBe(240)
  })
  it("resizes docked panels from the keyboard within limits", () => {
    const onSize = vi.fn()
    wrap(
      <d.DockPanel side="start" open size={510} maxSize={520} onSizeChange={onSize}>
        x
      </d.DockPanel>,
    )
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight", shiftKey: true })
    expect(onSize).toHaveBeenCalledWith(520)
  })
  it("opens the command palette by shortcut and runs a command", async () => {
    const run = vi.fn()
    const Host = () => {
      const [open, set] = React.useState(false)
      return (
        <d.CommandPalette
          open={open}
          onOpenChange={set}
          shortcut="Ctrl+K"
          commands={[
            { id: "one", label: "First" },
            { id: "two", label: "Second" },
          ].map((c) => ({ ...c, run: () => run(c.id) }))}
        />
      )
    }
    wrap(<Host />)
    fireEvent.keyDown(window, { key: "k", code: "KeyK", ctrlKey: true })
    await userEvent.type(await screen.findByRole("combobox"), "sec{Enter}")
    expect(run).toHaveBeenCalledExactlyOnceWith("two")
  })
})
