import { createSemanticStore, type SemanticStore } from "@kaiwen-ui/semantic/core"
import type { BenchmarkCase } from "./stats.ts"

const node = (i: number) => ({
  id: `node.${i}`,
  instanceId: `i${i}`,
  parentId: i ? `i${Math.floor((i - 1) / 8)}` : undefined,
  pageId: `page.${i % 10}`,
  role: i % 5 ? "item" : "button",
  label: `Node ${i}`,
  capabilities: i % 5 ? undefined : ["press"],
})
function filled(size: number) {
  const store = createSemanticStore({ historyLimit: 100 })
  for (let i = 0; i < 10; i++) store.registerPage({ id: `page.${i}`, title: `Page ${i}`, navigate() {} })
  const off = Array.from({ length: size }, (_, i) => store.registerNode(node(i)))
  for (let i = 0; i < Math.min(size / 10, 200); i++)
    store.registerAction({
      id: `action.${i}`,
      label: `Action ${i}`,
      pageId: `page.${i % 10}`,
      exposed: true,
      execute() {},
    })
  return { store, off }
}
/** Registry work without rendering. The Performance Lab measures the cost inside React. */
export function semanticCases(sizes: readonly number[] = [100, 1_000, 10_000]): BenchmarkCase[] {
  return sizes
    .flatMap((size): BenchmarkCase[] => {
      const samples = size >= 10_000 ? 12 : 30
      let store: SemanticStore
      let off: (() => void)[] = []
      const prepare = () => {
        if (!store) ({ store, off } = filled(size))
      }
      const of = (name: string, run: () => unknown, more: Partial<BenchmarkCase> = {}): BenchmarkCase => ({
        id: `semantic/${name}/${size}`,
        suite: "semantic",
        samples,
        setup: prepare,
        run,
        ...more,
      })
      let tick = 0
      let fresh: ReturnType<typeof filled>
      return [
        of(
          "register",
          () => {
            fresh = filled(size)
          },
          { setup: undefined },
        ),
        of(
          "remove",
          () => {
            for (const f of fresh.off) f()
          },
          {
            setup: () => {
              fresh = filled(size)
            },
          },
        ),
        of("update-one", () => store.updateNode(`i${tick++ % size}`, { label: `Changed ${tick}` }), {
          iterations: 200,
        }),
        of("query-role", () => store.findNodes({ role: "button" }), { iterations: 5 }),
        of("query-id", () => store.findNodes({ id: `node.${tick++ % size}` }), { iterations: 500 }),
        of("runtime-tree", () => store.getRuntimeTree()),
        of("find-actions", () => store.findActions({ pageId: "page.3" }), { iterations: 20 }),
        of("snapshot", () => JSON.stringify(store.getSnapshot())),
        {
          id: `semantic/release/${size}`,
          suite: "semantic",
          samples: 1,
          setup: prepare,
          run: () => {
            for (const f of off) f()
            off = []
          },
        },
      ]
    })
    .filter((c) => !c.id.includes("/release/"))
}
