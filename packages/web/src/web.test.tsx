import { LocaleProvider, createMemoryStorage, type SpeechToTextAdapter } from "@kaiwen-ui/core"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import * as ai from "./ai/index.ts"
import * as audio from "./audio/index.ts"
import * as ui from "./index.ts"

const wrap = (node: React.ReactNode) =>
  render(
    <LocaleProvider defaultLocale="en">
      <ui.TooltipProvider>{node}</ui.TooltipProvider>
    </LocaleProvider>,
  )

/** Color rules need layout, so they run in Playwright instead. */
async function expectAccessible(container: Element) {
  const result = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  })
  expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
}

describe("logo", () => {
  it("has a name on its own and none next to the written name", () => {
    const { container, rerender } = render(<ui.KaiwenLogo />)
    screen.getByRole("img", { name: "Kaiwen" })
    rerender(<ui.KaiwenLogo aria-hidden />)
    expect(screen.queryByRole("img")).toBeNull()
    expect(container.querySelector("svg")?.getAttribute("aria-label")).toBeNull()
  })
})

describe("theme", () => {
  beforeEach(() => document.documentElement.removeAttribute("style"))
  const Probe = () => {
    const t = ui.useTheme()
    return (
      <button
        onClick={() => {
          t.setMode("dark")
          t.setDensity("compact")
        }}
      >
        {t.resolvedMode}
      </button>
    )
  }
  it("applies and persists mode and density", async () => {
    const storage = createMemoryStorage()
    render(
      <ui.ThemeProvider storage={storage} defaultMode="light">
        <Probe />
      </ui.ThemeProvider>,
    )
    expect(document.documentElement.classList.contains("dark")).toBe(false)
    await userEvent.click(screen.getByRole("button", { name: "light" }))
    expect(document.documentElement.classList.contains("dark")).toBe(true)
    expect(document.documentElement.dataset.density).toBe("compact")
    expect(JSON.parse(storage.get("kaiwen-ui")!)).toMatchObject({ mode: "dark", density: "compact" })
  })
  it("ignores corrupt stored values", () => {
    render(
      <ui.ThemeProvider
        storage={createMemoryStorage({ "kaiwen-ui": '{"mode":"neon","density":4}' })}
        defaultMode="light"
      >
        <Probe />
      </ui.ThemeProvider>,
    )
    screen.getByText("light")
  })
  it("leaves the app's own inline variables alone", () => {
    const root = document.documentElement
    root.style.setProperty("--app-header", "40px")
    const { rerender } = render(
      <ui.ThemeProvider storage={null} theme={{ schemaVersion: 1, name: "x", radiusScale: 2 }}>
        x
      </ui.ThemeProvider>,
    )
    const themed = [...root.style].filter((n) => n.startsWith("--") && n !== "--app-header")
    expect(themed.length).toBeGreaterThan(0)
    rerender(<ui.ThemeProvider storage={null}>x</ui.ThemeProvider>)
    expect([...root.style].filter((n) => n.startsWith("--"))).toEqual(["--app-header"])
    root.style.removeProperty("--app-header")
  })
  it("applies a custom theme and removes it again", () => {
    const { rerender } = render(
      <ui.ThemeProvider storage={null} theme={{ schemaVersion: 1, name: "x", radiusScale: 2 }}>
        x
      </ui.ThemeProvider>,
    )
    expect(document.documentElement.style.getPropertyValue("--k-radius-md")).toBe("10px")
    rerender(<ui.ThemeProvider storage={null}>x</ui.ThemeProvider>)
    expect(document.documentElement.style.getPropertyValue("--k-radius-md")).toBe("")
  })
})

describe("core components", () => {
  it("dialog traps, closes on Escape and restores focus", async () => {
    wrap(
      <ui.Dialog>
        <ui.DialogTrigger>Open</ui.DialogTrigger>
        <ui.DialogContent>
          <ui.DialogTitle>Title</ui.DialogTitle>
          <ui.DialogDescription>Text</ui.DialogDescription>
        </ui.DialogContent>
      </ui.Dialog>,
    )
    const trigger = screen.getByText("Open")
    await userEvent.click(trigger)
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true)
    screen.getByRole("button", { name: "Close" })
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(document.activeElement).toBe(trigger)
  })
  it("dropdown menu is keyboard operable", async () => {
    const onSelect = vi.fn()
    wrap(
      <ui.DropdownMenu>
        <ui.DropdownMenuTrigger>Menu</ui.DropdownMenuTrigger>
        <ui.DropdownMenuContent>
          <ui.DropdownMenuItem>One</ui.DropdownMenuItem>
          <ui.DropdownMenuItem onSelect={onSelect}>Two</ui.DropdownMenuItem>
        </ui.DropdownMenuContent>
      </ui.DropdownMenu>,
    )
    await userEvent.tab()
    await userEvent.keyboard("{Enter}{ArrowDown}{Enter}")
    expect(onSelect).toHaveBeenCalledOnce()
  })
  it("localizes built-in labels", () => {
    render(
      <LocaleProvider locale="tr">
        <ui.Pagination>
          <ui.PaginationContent>
            <ui.PaginationItem>
              <ui.PaginationPrevious href="#" />
            </ui.PaginationItem>
          </ui.PaginationContent>
        </ui.Pagination>
      </LocaleProvider>,
    )
    screen.getByRole("navigation", { name: "Sayfalama" })
    screen.getByRole("link", { name: "Önceki sayfaya git" })
    screen.getByText("Önceki")
  })
  it("copy button only confirms real copies", async () => {
    const write = vi.fn().mockRejectedValueOnce(new Error("blocked")).mockResolvedValue(undefined)
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: write } })
    wrap(<ui.CopyButton value="abc" tooltip={false} />)
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Copy" })))
    screen.getByRole("button", { name: "Copy" })
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Copy" })))
    screen.getByRole("button", { name: "Copied" })
    vi.unstubAllGlobals()
  })
  it("data table sorts, filters, pages and selects", async () => {
    const data = Array.from({ length: 25 }, (_, i) => ({ id: `r${i}`, name: `Item ${i}`, n: (i * 7) % 25 }))
    const onSelection = vi.fn()
    const { container } = wrap(
      <ui.DataTable
        label="Items"
        data={data}
        getRowId={(r) => r.id}
        selectable
        onSelectionChange={onSelection}
        columns={[
          { accessorKey: "name", header: "Name" },
          { accessorKey: "n", header: "Count" },
        ]}
      />,
    )
    expect(screen.getAllByRole("row")).toHaveLength(11)
    screen.getByText("Page 1 of 3")
    await userEvent.click(screen.getByRole("button", { name: "Go to next page" }))
    screen.getByText("Page 2 of 3")
    await userEvent.type(screen.getByRole("searchbox"), "Item 24")
    expect(screen.getAllByRole("row")).toHaveLength(2)
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row" }))
    expect(onSelection).toHaveBeenLastCalledWith(["r24"])
    await expectAccessible(container)
  })
  it("representative form markup is accessible", async () => {
    const { container } = wrap(
      <form>
        <ui.Field data-invalid>
          <ui.FieldLabel htmlFor="e">Email</ui.FieldLabel>
          <ui.Input id="e" aria-invalid aria-describedby="err" />
          <ui.FieldError id="err">Required</ui.FieldError>
        </ui.Field>
        <ui.Field orientation="horizontal">
          <ui.Checkbox id="c" />
          <ui.FieldLabel htmlFor="c">Agree</ui.FieldLabel>
        </ui.Field>
        <ui.Switch aria-label="Sync" />
        <ui.Tabs defaultValue="a">
          <ui.TabsList>
            <ui.TabsTrigger value="a">A</ui.TabsTrigger>
            <ui.TabsTrigger value="b">B</ui.TabsTrigger>
          </ui.TabsList>
          <ui.TabsContent value="a">x</ui.TabsContent>
          <ui.TabsContent value="b">y</ui.TabsContent>
        </ui.Tabs>
        <ui.IconButton label="Settings">
          <svg />
        </ui.IconButton>
      </form>,
    )
    await expectAccessible(container)
  })
})

describe("speech", () => {
  function fakeAdapter() {
    let handlers!: Parameters<SpeechToTextAdapter["start"]>[0]
    const session = { stop: vi.fn(async () => {}), cancel: vi.fn() }
    const adapter: SpeechToTextAdapter = {
      start: vi.fn(async (h) => {
        handlers = h
        h.onStateChange("listening")
        return session
      }),
    }
    return { adapter, session, emit: () => handlers }
  }
  it("appends final dictation to the text", async () => {
    const fake = fakeAdapter()
    const Host = () => {
      const [v, set] = React.useState("Hello")
      return <audio.DictationInput adapter={fake.adapter} value={v} onValueChange={set} aria-label="Note" />
    }
    wrap(<Host />)
    await userEvent.click(screen.getByRole("button", { name: "Dictate" }))
    act(() => fake.emit().onFinal("world"))
    act(() => fake.emit().onFinal("again"))
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("Hello world again")
    await userEvent.click(screen.getByRole("button", { name: "Stop recording" }))
    expect(fake.session.stop).toHaveBeenCalledOnce()
  })
  it("cancels a session on unmount and reports start errors", async () => {
    const fake = fakeAdapter()
    const view = wrap(<audio.VoiceInput adapter={fake.adapter} onTranscript={() => {}} />)
    await userEvent.click(screen.getByRole("button"))
    view.unmount()
    expect(fake.session.cancel).toHaveBeenCalledOnce()
    wrap(
      <audio.VoiceInput
        adapter={{
          start: async () => {
            throw new Error("no engine")
          },
        }}
        onTranscript={() => {}}
      />,
    )
    await userEvent.click(screen.getByRole("button"))
    screen.getByText("Something went wrong")
  })
  it("reports unsupported recording without touching the microphone on mount", async () => {
    wrap(<audio.AudioRecorder />)
    await userEvent.click(screen.getByRole("button", { name: "Start recording" }))
    screen.getByText("Audio capture is not supported here")
  })
})

describe("ai", () => {
  it("composer sends on Enter, keeps Shift+Enter and blocks empty text", async () => {
    const onSubmit = vi.fn()
    const { container } = wrap(<ai.PromptComposer onSubmit={onSubmit} />)
    const box = screen.getByRole("textbox")
    await userEvent.type(box, "  {Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
    await userEvent.type(box, "a{Shift>}{Enter}{/Shift}b{Enter}")
    expect(onSubmit).toHaveBeenCalledWith("a\nb")
    expect((box as HTMLTextAreaElement).value).toBe("")
    await expectAccessible(container)
  })
  it("streams text and reports completion", async () => {
    const onDone = vi.fn()
    async function* stream() {
      yield "Hel"
      yield "lo"
    }
    const s = stream()
    wrap(<ai.StreamingMessage stream={s} onDone={onDone} />)
    await screen.findByText("Hello")
    expect(onDone).toHaveBeenCalledWith("Hello")
  })
  it("does not turn unsafe citation URLs into links", () => {
    wrap(
      <>
        <ai.Citation index={1} source={{ title: "Bad", url: "javascript:alert(1)" }} />
        <ai.SourceList sources={[{ title: "Good", url: "https://example.com" }]} />
      </>,
    )
    expect(screen.queryByRole("link", { name: /Bad/ })).toBeNull()
    screen.getByRole("link", { name: "Good" })
  })
  it("agent surfaces are accessible", async () => {
    const { container } = wrap(
      <>
        <ai.AgentTree
          agents={[
            {
              id: "a",
              name: "Lead",
              status: "running",
              children: [{ id: "b", name: "Tester", status: "error" }],
            },
          ]}
          onSelect={() => {}}
        />
        <ai.ExecutionPlan
          steps={[
            { id: "1", title: "Read", status: "success" },
            { id: "2", title: "Write", status: "running" },
          ]}
        />
        <ai.ApprovalRequest description="Delete 3 files" destructive />
        <ai.ToolCall name="search" status="success" input={{ q: "x" }} output="ok" defaultOpen />
        <ai.ContextUsage used={950} total={1000} />
        <ai.TokenUsage usage={{ input: 1200, output: 30 }} />
      </>,
    )
    screen.getByText("1 of 2 steps done")
    await expectAccessible(container)
  })
})
