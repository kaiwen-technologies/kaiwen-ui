import {
  Button,
  Checkbox,
  DataTable,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  Field,
  FieldLabel,
  Input,
  Sidebar,
  SidebarContent,
  SidebarProvider,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TooltipProvider,
} from "@kaiwen-ui/web"
import { LiveWaveform, Waveform } from "@kaiwen-ui/web/audio"
import { StreamingMessage } from "@kaiwen-ui/web/ai"
import { ThemeProvider, useTheme } from "@kaiwen-ui/web/theme"
import { createMemoryStorage, LocaleProvider, Msg } from "@kaiwen-ui/core"
import {
  DockPanel,
  SidebarItem,
  TreeView,
  VirtualTree,
  WorkspaceTabs,
  type TreeNode,
} from "@kaiwen-ui/desktop"
import { Inspector } from "@kaiwen-ui/inspector"
import { createSemanticStore, SemanticPage, SemanticRegion, SemanticUIProvider } from "@kaiwen-ui/semantic"
import { getTemplate } from "@kaiwen-ui/templates"
import type { BenchmarkCase } from "kaiwen-ui/bench"
import * as React from "react"
import { flushSync } from "react-dom"
import { createRoot, type Root } from "react-dom/client"

type Node = React.ReactNode
/** Where cases render: on screen but behind the page, so layout and paint work is real. */
function stage() {
  const el = document.createElement("div")
  el.setAttribute("aria-hidden", "true")
  el.inert = true
  el.style.cssText = "position:fixed;inset:0;z-index:-1;overflow:hidden;opacity:0.01;pointer-events:none"
  document.body.append(el)
  return el
}
class Harness {
  el?: HTMLElement
  root?: Root
  setState: (n: number) => void = () => {}
  failure: unknown
  open() {
    this.failure = undefined
    this.el = stage()
    this.root = createRoot(this.el, {
      onUncaughtError: (e) => {
        this.failure = e
      },
    })
  }
  /** A case that crashes must not count as a fast one. */
  private height() {
    if (this.failure) throw this.failure
    return this.el!.offsetHeight
  }
  /** Renders and forces layout, which is part of what a user waits for. */
  render(node: Node) {
    flushSync(() => this.root!.render(node))
    return this.height()
  }
  change(n: number) {
    flushSync(() => this.setState(n))
    return this.height()
  }
  unmount() {
    this.root?.unmount()
    this.root = undefined
  }
  close() {
    this.unmount()
    this.el?.remove()
    this.el = undefined
  }
}
const memory = createMemoryStorage()
const Page = ({ children }: { children: Node }) => (
  <LocaleProvider locale="en">
    <ThemeProvider storage={null}>
      <TooltipProvider>{children}</TooltipProvider>
    </ThemeProvider>
  </LocaleProvider>
)
const times = (n: number, f: (i: number) => Node) => Array.from({ length: n }, (_, i) => f(i))

interface Options {
  samples?: number
  iterations?: number
  wrap?: boolean
}
const wrapped = (node: Node, wrap = true) => (wrap ? <Page>{node}</Page> : node)
function mount(suite: string, id: string, make: () => Node, o: Options = {}): BenchmarkCase {
  const h = new Harness()
  return {
    id: `${suite}/${id}/mount`,
    suite,
    samples: o.samples,
    setup: () => h.open(),
    run: () => h.render(wrapped(make(), o.wrap)),
    teardown: () => h.close(),
  }
}
function unmount(suite: string, id: string, make: () => Node, o: Options = {}): BenchmarkCase {
  const h = new Harness()
  return {
    id: `${suite}/${id}/unmount`,
    suite,
    samples: o.samples,
    setup: () => {
      h.open()
      h.render(wrapped(make(), o.wrap))
    },
    run: () => h.unmount(),
    teardown: () => h.close(),
  }
}
/** Re-renders a mounted tree with a state change. `make` receives a counter. */
function update(suite: string, id: string, make: (n: number) => Node, o: Options = {}): BenchmarkCase {
  const h = new Harness()
  let n = 0
  function Stateful() {
    const [value, set] = React.useState(0)
    React.useLayoutEffect(() => {
      h.setState = set
    }, [])
    return make(value)
  }
  return {
    id: `${suite}/${id}`,
    suite,
    samples: o.samples,
    setup: () => {
      if (n > 1e6) n = 0
      h.open()
      h.render(wrapped(<Stateful />, o.wrap))
      h.change(++n)
    },
    run: () => h.change(++n),
    teardown: () => h.close(),
  }
}

const buttons = (n: number) => times(n, (i) => <Button key={i}>Save {i}</Button>)
const fields = (n: number) =>
  times(n, (i) => (
    <Field key={i}>
      <FieldLabel htmlFor={`f${i}`}>Name</FieldLabel>
      <Input id={`f${i}`} />
    </Field>
  ))
const tabs = (value: string) => (
  <Tabs value={value}>
    <TabsList>
      {["a", "b", "c"].map((v) => (
        <TabsTrigger key={v} value={v}>
          {v}
        </TabsTrigger>
      ))}
    </TabsList>
    {["a", "b", "c"].map((v) => (
      <TabsContent key={v} value={v}>
        {fields(5)}
      </TabsContent>
    ))}
  </Tabs>
)

function clickCase(): BenchmarkCase {
  const h = new Harness()
  return {
    id: "component/checkbox/click",
    suite: "component",
    setup: () => {
      h.open()
      h.render(
        <Page>
          {times(50, (i) => (
            <Checkbox key={i} aria-label={`Row ${i}`} />
          ))}
        </Page>,
      )
    },
    run: () => {
      flushSync(() => h.el!.querySelector("button")!.click())
      return h.el!.offsetHeight
    },
    teardown: () => h.close(),
  }
}
function ThemeDriver({ n, what }: { n: number; what: "mode" | "density" }) {
  const { setMode, setDensity } = useTheme()
  React.useLayoutEffect(() => {
    if (what === "mode") setMode(n % 2 ? "dark" : "light")
    else setDensity(n % 2 ? "compact" : "comfortable")
  }, [n, what, setMode, setDensity])
  return null
}
/** The page's own provider owns the root element, so these use a separate target. */
function ThemeTree({ n, what }: { n: number; what: "mode" | "density" }) {
  const [target, setTarget] = React.useState<HTMLElement | null>(null)
  return (
    <div ref={setTarget}>
      {target && (
        <ThemeProvider storage={null} target={target}>
          <ThemeDriver n={n} what={what} />
          {buttons(200)}
        </ThemeProvider>
      )}
    </div>
  )
}
const component: BenchmarkCase[] = [
  mount("component", "button-100", () => buttons(100)),
  update("component", "button-100/rerender", (n) => <div data-n={n}>{buttons(100)}</div>),
  unmount("component", "button-100", () => buttons(100)),
  mount("component", "field-50", () => fields(50)),
  update("component", "input/state-update", (n) => <Input readOnly aria-label="Name" value={`Atlas ${n}`} />),
  clickCase(),
  update("component", "theme-switch-200", (n) => <ThemeTree n={n} what="mode" />, { wrap: false }),
  update("component", "density-switch-200", (n) => <ThemeTree n={n} what="density" />, { wrap: false }),
  update(
    "component",
    "locale-switch-200",
    (n) => (
      <LocaleProvider locale={n % 2 ? "tr" : "en"} storage={memory}>
        {times(200, (i) => (
          <Button key={i}>
            <Msg id="common.search" />
          </Button>
        ))}
      </LocaleProvider>
    ),
    { wrap: false },
  ),
]

const workspaceTabs = times(40, (i) => i).map((i) => ({
  id: `t${i}`,
  title: `note-${i}.md`,
  label: `note-${i}.md`,
}))
const flatNodes = (n: number): TreeNode[] =>
  Array.from({ length: n }, (_, i) => ({ id: `f${i}`, name: `file-${i}.md` }))
const overlay = (kind: "dialog" | "drawer") => (n: number) =>
  kind === "dialog" ? (
    <Dialog open={n % 2 === 1}>
      <DialogContent>
        <DialogTitle>Rename</DialogTitle>
        <DialogDescription>Everyone sees the new name.</DialogDescription>
        {fields(3)}
      </DialogContent>
    </Dialog>
  ) : (
    <Drawer open={n % 2 === 1}>
      <DrawerContent>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Choose what to show.</DrawerDescription>
        {fields(3)}
      </DrawerContent>
    </Drawer>
  )

async function layout(sizes: readonly number[]): Promise<BenchmarkCase[]> {
  const Workspace = (await getTemplate("notes-workspace")!.load()).default
  return [
    update("layout", "sidebar/collapse", (n) => (
      <SidebarProvider open={n % 2 === 0}>
        <Sidebar collapsible="icon">
          <SidebarContent>
            {times(40, (i) => (
              <SidebarItem key={i}>Item {i}</SidebarItem>
            ))}
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )),
    update("layout", "dock-panel/resize", (n) => (
      <div className="flex h-96">
        <DockPanel side="start" open size={200 + (n % 100)} onSizeChange={() => {}}>
          {times(60, (i) => (
            <SidebarItem key={i}>Item {i}</SidebarItem>
          ))}
        </DockPanel>
        <p>Editor</p>
      </div>
    )),
    update("layout", "tabs/switch", (n) => tabs(["a", "b", "c"][n % 3])),
    update("layout", "workspace-tabs-40/switch", (n) => (
      <WorkspaceTabs tabs={workspaceTabs as never} value={`t${n % 40}`} onValueChange={() => {}} />
    )),
    update("layout", "dialog/toggle", overlay("dialog")),
    update("layout", "drawer/toggle", overlay("drawer")),
    mount("layout", "workspace-page", () => <Workspace />, { samples: 15 }),
    mount("layout", "tree-1000", () => <TreeView label="Files" nodes={flatNodes(1000)} />, { samples: 10 }),
    ...sizes.map((n) => {
      const nodes = flatNodes(n)
      return mount("layout", `virtual-tree-${n}`, () => (
        <VirtualTree label="Files" className="h-96" nodes={nodes} />
      ))
    }),
  ]
}

interface Row {
  id: string
  name: string
  size: number
  owner: string
}
const rows = (n: number): Row[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `r${i}`,
    name: `file-${i}.md`,
    size: (i * 7919) % 5000,
    owner: ["Ada", "Deniz", "Mert"][i % 3],
  }))
const columns = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "size", header: "Size" },
  { accessorKey: "owner", header: "Owner" },
]
const chunks = Array.from({ length: 400 }, (_, i) => `word${i} `)
async function* stream() {
  for (const c of chunks) yield c
}
function data(sizes: readonly number[]): BenchmarkCase[] {
  return [
    mount(
      "data",
      "table-500",
      () => (
        <Table>
          <TableBody>
            {rows(500).map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.name}</TableCell>
                <TableCell>{r.size}</TableCell>
                <TableCell>{r.owner}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ),
      { samples: 12 },
    ),
    ...sizes.flatMap((n) => {
      const all = rows(n)
      const halves = [all, all.slice(0, Math.ceil(n / 2))]
      return [
        mount(
          "data",
          `data-table-virtual-${n}`,
          () => (
            <DataTable
              label="Files"
              columns={columns}
              data={all}
              getRowId={(r) => r.id}
              virtualHeight={400}
            />
          ),
          { samples: 15 },
        ),
        update(
          "data",
          `data-table-virtual-${n}/replace-data`,
          (v) => (
            <DataTable
              label="Files"
              columns={columns}
              data={halves[v % 2]}
              getRowId={(r) => r.id}
              virtualHeight={400}
            />
          ),
          { samples: 15 },
        ),
      ]
    }),
    update(
      "data",
      "log-1000/append",
      (n) => (
        <pre>
          {times(1000, (i) => (
            <LogLine key={i + n} text={`12:00:00 info request ${i + n} finished`} />
          ))}
        </pre>
      ),
      { samples: 15 },
    ),
    streaming(),
  ]
}
const LogLine = React.memo(({ text }: { text: string }) => (
  <span className="block font-mono text-xs">{text}</span>
))
function streaming(): BenchmarkCase {
  const h = new Harness()
  return {
    id: "data/streaming-message-400-tokens",
    suite: "data",
    samples: 10,
    setup: () => h.open(),
    run: () =>
      new Promise<void>((done) => {
        h.render(
          <Page>
            <StreamingMessage stream={stream()} onDone={() => done()} />
          </Page>,
        )
      }),
    teardown: () => h.close(),
  }
}

/** Deterministic levels, so every run draws the same picture. */
const levels = (n: number, shift = 0) =>
  Array.from({ length: n }, (_, i) => (Math.sin((i + shift) / 7) + 1) / 2)
const audio: BenchmarkCase[] = [
  mount("audio", "waveform-1000", () => <Waveform data={levels(1000)} height={64} />),
  update("audio", "waveform-1000/redraw", (n) => <Waveform data={levels(1000, n)} height={64} />),
  mount("audio", "live-waveform-idle", () => <LiveWaveform active={false} height={64} />),
  unmount("audio", "live-waveform-idle", () => <LiveWaveform active={false} height={64} />),
]

const regions = (n: number, label = 0) =>
  times(n, (i) => (
    <SemanticRegion key={i} id={`node.${i}`} role="region" label={i ? `Node ${i}` : `Node ${label}`}>
      <i />
    </SemanticRegion>
  ))
function semantic(sizes: readonly number[]): BenchmarkCase[] {
  return [
    ...sizes.flatMap((n) => {
      const samples = n >= 10_000 ? 6 : 15
      return [
        mount("semantic", `regions-${n}-disabled`, () => <>{regions(n)}</>, { samples }),
        mount(
          "semantic",
          `regions-${n}-enabled`,
          () => (
            <SemanticUIProvider>
              <SemanticPage id="p" title="Page">
                {regions(n)}
              </SemanticPage>
            </SemanticUIProvider>
          ),
          { samples },
        ),
        update(
          "semantic",
          `regions-${n}-enabled/update-one`,
          (v) => (
            <SemanticUIProvider>
              <SemanticPage id="p" title="Page">
                {regions(n, v)}
              </SemanticPage>
            </SemanticUIProvider>
          ),
          { samples },
        ),
      ]
    }),
    inspector(false),
    inspector(true),
  ]
}
/** Cost of one registry change with and without an open inspector. */
function inspector(open: boolean): BenchmarkCase {
  const h = new Harness()
  const store = createSemanticStore()
  let n = 0
  return {
    id: `semantic/update-with-inspector-${open ? "open" : "closed"}`,
    suite: "semantic",
    samples: 20,
    setup: () => {
      h.open()
      h.render(
        <Page>
          <SemanticUIProvider store={store}>
            <SemanticPage id="p" title="Page">
              {regions(200)}
            </SemanticPage>
            {open && <Inspector defaultTab="runtime" className="h-96" />}
          </SemanticUIProvider>
        </Page>,
      )
    },
    run: () => {
      const node = store.findNodes({})[0]
      flushSync(() => store.updateNode(node.instanceId, { label: `Changed ${++n}` }))
      return h.el!.offsetHeight
    },
    teardown: () => h.close(),
  }
}

export const suites = ["component", "layout", "data", "audio", "semantic"] as const
export type Suite = (typeof suites)[number]
export async function casesFor(
  selected: readonly Suite[],
  sizes: readonly number[],
): Promise<BenchmarkCase[]> {
  const build: Record<Suite, () => BenchmarkCase[] | Promise<BenchmarkCase[]>> = {
    component: () => component,
    layout: () => layout(sizes),
    data: () => data(sizes),
    audio: () => audio,
    semantic: () => semantic(sizes),
  }
  return (await Promise.all(selected.map((s) => build[s]()))).flat()
}

export interface FrameReport {
  motion: "full" | "reduced"
  frames: number
  medianFrame: number
  p95Frame: number
  dropped: number
  longTasks: number
}
/** Opens and closes a docked panel for a moment and watches every frame. */
export async function measureFrames(motion: "full" | "reduced", duration = 1500): Promise<FrameReport> {
  const h = new Harness()
  h.open()
  let flip = 0
  const Demo = () => {
    const [n, set] = React.useState(0)
    React.useLayoutEffect(() => {
      h.setState = set
    }, [])
    return (
      <div className="flex h-96">
        <DockPanel side="start" open={n % 2 === 0} size={260} onSizeChange={() => {}}>
          {times(60, (i) => (
            <SidebarItem key={i}>Item {i}</SidebarItem>
          ))}
        </DockPanel>
        <Dialog open={n % 2 === 1}>
          <DialogContent>
            <DialogTitle>Rename</DialogTitle>
            <DialogDescription>New name</DialogDescription>
          </DialogContent>
        </Dialog>
      </div>
    )
  }
  h.render(
    <LocaleProvider locale="en">
      <ThemeProvider storage={null} target={h.el} defaultMotion={motion}>
        <Demo />
      </ThemeProvider>
    </LocaleProvider>,
  )
  let longTasks = 0
  const observer = PerformanceObserver.supportedEntryTypes.includes("longtask")
    ? new PerformanceObserver((list) => {
        longTasks += list.getEntries().length
      })
    : undefined
  observer?.observe({ type: "longtask" })
  const deltas: number[] = []
  await new Promise<void>((done) => {
    const start = performance.now()
    let last = start
    const frame = (now: number) => {
      if (deltas.length || now > last) deltas.push(now - last)
      last = now
      if (now - start > (flip + 1) * 300) h.setState(++flip)
      if (now - start < duration) requestAnimationFrame(frame)
      else done()
    }
    requestAnimationFrame(frame)
  })
  observer?.disconnect()
  h.close()
  const sorted = deltas.slice(1).sort((a, b) => a - b)
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0
  // The fastest quarter of the frames shows the display's own interval.
  const interval = at(0.25)
  return {
    motion,
    frames: sorted.length,
    medianFrame: at(0.5),
    p95Frame: at(0.95),
    dropped: sorted.reduce((n, d) => n + Math.max(0, Math.round(d / interval) - 1), 0),
    longTasks,
  }
}
