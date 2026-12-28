import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { manifest, starters } from "@kaiwen-ui/manifest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { compareReports, runCases, semanticCases, summarize, type BenchmarkReport } from "./bench/index.ts"
import { run } from "./cli.ts"
import { create } from "./create.ts"

let dir: string
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "kaiwen-cli-"))
})
afterAll(() => rmSync(dir, { recursive: true, force: true }))
const project = (name: string, files: Record<string, string>) => {
  const root = join(dir, name)
  for (const [f, text] of Object.entries({ "package.json": "{}", ...files })) {
    mkdirSync(join(root, f, ".."), { recursive: true })
    writeFileSync(join(root, f), text)
  }
  return root
}

describe("library commands", () => {
  it("lists, searches and describes items", async () => {
    expect((await run(["list", "components", "--platform", "ios"])).data).toSatisfy(
      (l: { platforms: string[] }[]) => l.length > 50 && l.every((i) => i.platforms.includes("ios")),
    )
    expect((await run(["search", "components", "audio recorder"])).data).toMatchObject([
      { id: "audio-recorder" },
      ...Array(((await run(["search", "components", "audio recorder"])).data as unknown[]).length - 1).fill(
        {},
      ),
    ])
    const info = await run(["info", "button", "--format", "json"])
    expect(info).toMatchObject({ code: 0, json: true, data: { id: "button", registry: "button" } })
    expect(info.text).toContain("npx shadcn@latest add @kaiwen-ui/button")
  })
  it("explains mistakes", async () => {
    await expect(run(["info", "buton-group"])).rejects.toThrow('There is no "buton-group"')
    await expect(run(["list", "things"])).rejects.toThrow("must be one of")
    await expect(run(["dance"])).rejects.toThrow("Unknown command")
    await expect(run(["list", "--nope"])).rejects.toThrow()
  })
})
describe("theme", () => {
  it("validates and exports", async () => {
    const root = project("theme", {
      "good.json": '{"schemaVersion":1,"name":"A","accent":"#2f7d5b"}',
      "bad.json": '{"schemaVersion":1,"name":"A","colors":{"light":{"background":"red; } body {"}}}',
    })
    expect((await run(["theme", "validate", "good.json"], root)).code).toBe(0)
    expect((await run(["theme", "validate", "bad.json"], root)).code).toBe(1)
    await expect(run(["theme", "export", "bad.json"], root)).rejects.toThrow("errors")
    await run(["theme", "export", "good.json", "--to", "css", "--out", "out/theme.css"], root)
    expect(readFileSync(join(root, "out/theme.css"), "utf8")).toContain("--background:")
  })
})
describe("lint", () => {
  it("reports, fixes and honors the project config", async () => {
    const root = project("lint", {
      "kaiwen.config.json": '{"rules":{"no-dark-colors":"off"},"messages":{"en":"en.json"}}',
      "en.json": '{"a":"A"}',
      "src/a.tsx": 'export const A = () => <p className="ml-2 bg-red-500 dark:bg-muted">{t("b")}</p>\n',
    })
    const first = await run(["lint", "src", "--json"], root)
    expect(first.code).toBe(1)
    expect((first.data as { messages: { rule: string }[] }).messages.map((m) => m.rule).sort()).toEqual([
      "kaiwen/logical-direction",
      "kaiwen/message-keys",
      "kaiwen/no-hardcoded-colors",
    ])
    await run(["lint", "--fix"], root)
    expect(readFileSync(join(root, "src/a.tsx"), "utf8")).toContain('"ms-2 bg-red-500')
    await expect(run(["lint", "--preset", "nice"], root)).rejects.toThrow("Unknown preset")
  })
})
describe("semantic", () => {
  const node = (id: string, instanceId: string, children: unknown[] = [], more = {}) => ({
    schemaVersion: 1,
    id,
    instanceId,
    componentType: "button",
    role: "button",
    children,
    ...more,
  })
  it("inspects and validates snapshots", async () => {
    const root = project("semantic", {
      "good.json": JSON.stringify({
        schemaVersion: 1,
        application: [],
        actions: [],
        runtime: [node("a", "1", [node("b", "2")])],
      }),
      "bad.json": JSON.stringify({
        application: [],
        actions: [],
        runtime: [node("a", "1", [node("b", "1", [], { actionIds: ["gone"], metadata: { password: "x" } })])],
      }),
    })
    expect((await run(["semantic", "inspect", "good.json"], root)).text).toMatch(/a.*\n.*b/)
    expect(await run(["semantic", "validate", "good.json"], root)).toMatchObject({
      code: 0,
      data: { nodes: 2 },
    })
    expect((await run(["semantic", "validate", "bad.json"], root)).data).toMatchObject({
      valid: false,
      errors: { length: 3 },
    })
  })
  it("never overwrites the provider", async () => {
    const root = project("init", {})
    expect((await run(["semantic", "init"], root)).code).toBe(0)
    await expect(run(["semantic", "init"], root)).rejects.toThrow("already exists")
  })
})
it("adds the MCP server next to existing ones", async () => {
  const root = project("mcp", { ".mcp.json": '{"mcpServers":{"other":{"command":"x"}}}' })
  await run(["mcp", "init"], root)
  await run(["mcp", "init"], root)
  expect(Object.keys(JSON.parse(readFileSync(join(root, ".mcp.json"), "utf8")).mcpServers)).toEqual([
    "other",
    "kaiwen-ui",
  ])
})
it("doctor reports missing packages", async () => {
  const root = project("doctor", { "package.json": '{"dependencies":{"@kaiwen-ui/web":"1"}}' })
  expect(await run(["doctor"], root)).toMatchObject({ code: 1 })
})
describe("create", () => {
  const all = starters.flatMap((s) => s.platforms.map((p) => [s.id, p] as const))
  it.each(all)("%s for %s has no leftovers", (starter, platform) => {
    const r = create({
      directory: join(dir, `My App ${starter} ${platform}`),
      platform,
      starter,
      semantic: platform !== "expo",
    })
    const read = (f: string) => readFileSync(join(r.directory, f), "utf8")
    for (const f of r.files) expect(read(f), f).not.toMatch(/__[A-Z]+__|\/\*semantic/)
    expect(JSON.parse(read("package.json")).name).toBe(`my-app-${starter}-${platform}`)
    const messages = read("src/messages.ts")
    for (const [, id] of read("src/pages.ts").matchAll(/t\("(page\.[\w.-]+)"\)/g))
      expect(messages.split(`"${id}"`).length).toBe(3)
  })
  it("refuses unknown choices and folders in use", () => {
    expect(() => create({ directory: join(dir, "x"), starter: "admin", platform: "expo" })).toThrow(
      "supports",
    )
    expect(() => create({ directory: join(dir, "theme") })).toThrow("not empty")
  })
})
describe("benchmarks", () => {
  const report = (median: number, mad = 0.01): BenchmarkReport => ({
    benchmarkVersion: 1,
    date: "",
    environment: { library: "", platform: "node", runtime: "", mode: "production" },
    warmup: "",
    unit: "ms",
    limitations: [],
    results: [
      {
        id: "a",
        suite: "s",
        samples: 1,
        iterations: 1,
        median,
        p75: median,
        p95: median,
        min: median,
        max: median,
        mad,
      },
    ],
  })
  it("summarizes samples", () =>
    expect(summarize([5, 1, 3])).toMatchObject({ median: 3, min: 1, max: 5, mad: 2 }))
  it("separates regressions from noise", () => {
    expect(compareReports(report(1), report(2))[0]!.verdict).toBe("slower")
    expect(compareReports(report(1), report(1.1))[0]!.verdict).toBe("same")
    expect(compareReports(report(1, 0.5), report(2))[0]!.verdict).toBe("same")
    expect(() =>
      compareReports(
        { ...report(1), environment: { ...report(1).environment, mode: "development" } },
        report(1),
      ),
    ).toThrow()
  })
  it("runs the semantic suite", async () => {
    const r = await runCases(
      semanticCases([50]).map((c) => ({ ...c, samples: 2, iterations: 1 })),
      { library: manifest.version, platform: "node", runtime: "test", mode: "development" },
    )
    expect(r.results).toHaveLength(8)
  })
})
