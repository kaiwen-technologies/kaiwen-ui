import { createRequire } from "node:module"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { CliError, findProject } from "../project.ts"
import type { BenchmarkCase } from "./stats.ts"

/** Renders components from the project's own node_modules to HTML, so its React and Kaiwen versions are measured. */
export async function componentCases(cwd: string): Promise<BenchmarkCase[]> {
  const root = findProject(cwd)?.root ?? cwd
  const require = createRequire(join(root, "package.json"))
  // Resolved as an ES module, because the packages have no CommonJS build.
  const load = async (name: string) => {
    try {
      return (await import(pathToFileURL(require.resolve(name)).href)) as Record<string, unknown>
    } catch (e) {
      throw new CliError(
        `Cannot load ${name} from ${root}. Run this inside a project that uses @kaiwen-ui/web. (${(e as Error).message.split("\n")[0]})`,
      )
    }
  }
  const [React, server, ui] = await Promise.all([
    load("react"),
    load("react-dom/server"),
    load("@kaiwen-ui/web"),
  ])
  const react = (React.default ?? React) as typeof import("react")
  const render = ((server.default ?? server) as typeof import("react-dom/server")).renderToString
  const h = react.createElement
  const c = ui as Record<string, import("react").ComponentType<Record<string, unknown>>>
  const many = (n: number, f: (i: number) => import("react").ReactNode) =>
    Array.from({ length: n }, (_, i) => f(i))
  const of = (id: string, element: () => import("react").ReactNode, iterations = 1): BenchmarkCase => ({
    id: `components/ssr/${id}`,
    suite: "components",
    iterations,
    run: () => render(element()),
  })
  return [
    of("button-100", () => many(100, (key) => h(c.Button!, { key }, "Save"))),
    of("field-50", () =>
      many(50, (key) =>
        h(
          c.Field!,
          { key },
          h(c.FieldLabel!, { htmlFor: `f${key}` }, "Name"),
          h(c.Input!, { id: `f${key}` }),
        ),
      ),
    ),
    of("table-100x5", () =>
      h(
        c.Table!,
        null,
        h(
          c.TableBody!,
          null,
          many(100, (r) =>
            h(
              c.TableRow!,
              { key: r },
              many(5, (k) => h(c.TableCell!, { key: k }, `${r}:${k}`)),
            ),
          ),
        ),
      ),
    ),
    of(
      "tabs",
      () =>
        h(
          c.Tabs!,
          { defaultValue: "a" },
          h(
            c.TabsList!,
            null,
            ["a", "b", "c"].map((v) => h(c.TabsTrigger!, { key: v, value: v }, v)),
          ),
          h(c.TabsContent!, { value: "a" }, "Content"),
        ),
      10,
    ),
  ]
}
