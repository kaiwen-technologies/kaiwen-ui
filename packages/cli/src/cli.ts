import { existsSync, mkdirSync, writeFileSync } from "node:fs"
import { arch, cpus, platform as os, release } from "node:os"
import { dirname, join, resolve } from "node:path"
import { parseArgs, type ParseArgsConfig } from "node:util"
import {
  docs,
  getItem,
  manifest,
  registryCommand,
  searchItems,
  starters,
  type ItemKind,
  type ManifestItem,
  type Platform,
} from "@kaiwen-ui/manifest"
import { validateNode, type SemanticSnapshot } from "@kaiwen-ui/semantic/core"
import {
  contrastReport,
  defaultTheme,
  resolveTheme,
  serializeTheme,
  themeToCss,
  themeToNativeCss,
  themeToNativeSource,
  themeToTypeScript,
  validateTheme,
  type ThemeConfig,
  tailwindTheme,
  lightColors,
  type ColorToken,
} from "@kaiwen-ui/tokens"
import { compareReports, runCases, semanticCases, type BenchmarkReport } from "./bench/index.ts"
import { create } from "./create.ts"
import { doctor } from "./doctor.ts"
import { lint } from "./lint.ts"
import { bold, dim, green, red, table, yellow } from "./output.ts"
import { CliError, detectPlatform, findProject, readJson } from "./project.ts"

export interface Result {
  code: number
  data: unknown
  text: string
}
export const help = `kaiwen ${manifest.version}

Library
  kaiwen list <components|blocks|layouts|templates|hooks|adapters|utilities|starters|guides> [--platform ios] [--category audio]
  kaiwen search [kind] <words>
  kaiwen info <id>
  kaiwen guide <id>

Project
  kaiwen create <directory> [--platform web|tauri|electron|expo] [--starter minimal] [--semantic] [--install] [--pm npm]
  kaiwen lint [paths] [--preset strict] [--fix] [--max-warnings 0]
  kaiwen doctor
  kaiwen mcp init [--client claude|cursor|vscode]

Theme
  kaiwen theme validate <theme.json>
  kaiwen theme export [theme.json] --to css|tailwind|native|native-css|typescript|json [--out file]

Semantic
  kaiwen semantic init
  kaiwen semantic validate [paths | snapshot.json]
  kaiwen semantic inspect <snapshot.json>

Performance
  kaiwen benchmark [--suite semantic|components] [--samples 30] [--baseline report.json] [--threshold 0.25] [--out report.json]

Every command accepts --format json.
`
const kinds: Record<string, ItemKind> = {
  components: "component",
  blocks: "block",
  layouts: "layout",
  templates: "template",
  hooks: "hook",
  adapters: "adapter",
  utilities: "utility",
}
const options = {
  format: { type: "string" },
  json: { type: "boolean" },
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "v" },
  platform: { type: "string" },
  category: { type: "string" },
  limit: { type: "string" },
  starter: { type: "string" },
  semantic: { type: "boolean" },
  install: { type: "boolean" },
  pm: { type: "string" },
  packages: { type: "string" },
  preset: { type: "string" },
  fix: { type: "boolean" },
  "max-warnings": { type: "string" },
  client: { type: "string" },
  to: { type: "string" },
  out: { type: "string" },
  suite: { type: "string" },
  samples: { type: "string" },
  baseline: { type: "string" },
  threshold: { type: "string" },
  sizes: { type: "string" },
} satisfies ParseArgsConfig["options"]
type Values = ReturnType<typeof parseArgs<{ options: typeof options; allowPositionals: true }>>["values"]

const one = <T extends string>(name: string, value: string, allowed: readonly T[]): T => {
  if (!allowed.includes(value as T)) throw new CliError(`${name} must be one of: ${allowed.join(", ")}.`)
  return value as T
}
const number = (name: string, value: string | undefined, fallback: number) => {
  if (value === undefined) return fallback
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) throw new CliError(`${name} must be a number.`)
  return n
}
const brief = (i: ManifestItem) => ({
  id: i.id,
  name: i.name,
  kind: i.kind,
  category: i.category,
  platforms: i.platforms,
  description: i.description,
})
const rows = (items: ManifestItem[]) =>
  items.length ? table(items.map((i) => [i.id, i.kind, i.description])) : "Nothing found."
function save(cwd: string, file: string, text: string) {
  const path = resolve(cwd, file)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
  return path
}

function info(id: string): Result {
  const item = getItem(id)
  if (!item) {
    const near = searchItems(id, {}, 5).map((i) => i.id)
    throw new CliError(`There is no "${id}".${near.length ? ` Similar: ${near.join(", ")}.` : ""}`)
  }
  const lines = [
    bold(item.name) + dim(`  ${item.id} · ${item.kind} · ${item.platforms.join(", ")} · ${item.stability}`),
    item.description,
    "",
    `Install   ${item.install}`,
  ]
  if (item.registry) lines.push(`Source    ${registryCommand(item.id)}`)
  if (item.exports.length)
    lines.push(
      `Import    import { ${item.exports.slice(0, 6).join(", ")}${item.exports.length > 6 ? ", …" : ""} } from "${item.import}"`,
    )
  if (item.props.length)
    lines.push(
      "",
      bold("Props"),
      table(
        item.props.map((p) => [
          `  ${p.name}${p.optional ? "?" : ""}`,
          p.type.length > 60 ? `${p.type.slice(0, 59)}…` : p.type,
          p.default ? `= ${p.default}` : "",
          p.description ?? "",
        ]),
      ),
    )
  if (item.accessibility.length)
    lines.push("", bold("Accessibility"), ...item.accessibility.map((a) => `  ${a}`))
  if (item.usage) lines.push("", bold("Example"), item.usage)
  if (item.source.url) lines.push("", dim(`Adapted from ${item.source.url} (${item.source.license})`))
  return { code: 0, data: item, text: lines.join("\n") }
}
async function theme(cwd: string, [action, file]: string[], v: Values): Promise<Result> {
  if (action !== "validate" && action !== "export")
    throw new CliError("Use kaiwen theme validate or kaiwen theme export.")
  if (action === "validate" && !file)
    throw new CliError("Name the theme file: kaiwen theme validate theme.json")
  const input = file ? readJson<unknown>(resolve(cwd, file)) : defaultTheme
  const issues = validateTheme(input)
  const errors = issues.filter((i) => i.severity === "error")
  const list = issues
    .map((i) => `${i.severity === "error" ? red("error  ") : yellow("warning")} ${i.path}: ${i.message}`)
    .join("\n")
  if (action === "validate") {
    const contrast = errors.length
      ? []
      : (["light", "dark"] as const).flatMap((mode) =>
          contrastReport(resolveTheme(input as ThemeConfig, { mode }))
            .filter((c) => !c.passes)
            .map((c) => ({ mode, ...c })),
        )
    return {
      code: errors.length ? 1 : 0,
      data: { valid: !errors.length, issues, contrast },
      text: list || green("The theme is valid."),
    }
  }
  if (errors.length) throw new CliError(`The theme has errors.\n${list}`)
  const config = input as ThemeConfig
  const to = one("--to", v.to ?? "css", ["css", "tailwind", "native", "native-css", "typescript", "json"])
  const text = {
    css: () => themeToCss(config),
    tailwind: () => `${themeToCss(config)}\n${tailwindTheme(Object.keys(lightColors) as ColorToken[])}`,
    native: () => themeToNativeSource(config),
    "native-css": () => themeToNativeCss(config),
    typescript: () => themeToTypeScript(config),
    json: () => serializeTheme(config),
  }[to]()
  if (!v.out) return { code: 0, data: { format: to, content: text }, text }
  const path = save(cwd, v.out, text)
  return { code: 0, data: { format: to, file: path }, text: `Wrote ${path}` }
}
type Tree = {
  id: string
  label?: string
  title?: string
  role?: string
  componentType?: string
  children: Tree[]
}
const draw = (nodes: Tree[], indent = ""): string =>
  nodes
    .map(
      (n) =>
        `${indent}${n.id}${dim(`  ${[n.title ?? n.label, n.componentType, n.role].filter(Boolean).join(" · ")}`)}\n${draw(n.children, `${indent}  `)}`,
    )
    .join("")
function snapshot(path: string) {
  const data = readJson<Partial<SemanticSnapshot> | Tree[]>(path)
  const runtime = (Array.isArray(data) ? data : (data.runtime ?? [])) as Tree[]
  const errors: string[] = []
  const seen = new Set<string>()
  let nodes = 0
  const actions = Array.isArray(data) ? undefined : new Set((data.actions ?? []).map((a) => a.id))
  const visit = (list: unknown[]) => {
    for (const raw of list) {
      const { children = [], ...n } = raw as Tree & { instanceId?: string; actionIds?: string[] }
      nodes++
      errors.push(...validateNode(n).errors)
      if (n.instanceId) {
        if (seen.has(n.instanceId)) errors.push(`Duplicate instanceId "${n.instanceId}".`)
        seen.add(n.instanceId)
      }
      for (const a of n.actionIds ?? [])
        if (actions && !actions.has(a)) errors.push(`${n.id} refers to unknown action "${a}".`)
      visit(children)
    }
  }
  visit(runtime)
  if (!Array.isArray(data) && !data.runtime && !data.application)
    errors.push("This is not a semantic snapshot: runtime and application are missing.")
  return { data, runtime, nodes, errors }
}
async function semantic(cwd: string, [action, ...rest]: string[], v: Values): Promise<Result> {
  if (action === "inspect") {
    if (!rest[0])
      throw new CliError(
        "Name a snapshot: kaiwen semantic inspect tree.json. The inspector and store.getSnapshot() create one.",
      )
    const s = snapshot(resolve(cwd, rest[0]))
    const full = Array.isArray(s.data) ? undefined : s.data
    return {
      code: 0,
      data: {
        nodes: s.nodes,
        errors: s.errors,
        application: full?.application ?? [],
        runtime: s.runtime,
        actions: full?.actions ?? [],
      },
      text: [
        full?.application?.length
          ? `${bold("Application")}\n${draw(full.application as unknown as Tree[], "  ")}`
          : "",
        `${bold("Runtime")} ${dim(`${s.nodes} nodes`)}\n${draw(s.runtime, "  ")}`,
        full?.actions?.length
          ? `${bold("Actions")}\n${full.actions.map((a) => `  ${a.id}${dim(`  ${a.label}${a.exposed ? " · exposed" : ""}${a.available ? "" : " · unavailable"}`)}`).join("\n")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
    }
  }
  if (action === "validate") {
    if (rest[0]?.endsWith(".json")) {
      const s = snapshot(resolve(cwd, rest[0]))
      return {
        code: s.errors.length ? 1 : 0,
        data: { valid: !s.errors.length, nodes: s.nodes, errors: s.errors },
        text: s.errors.length
          ? s.errors.map((e) => `${red("error")} ${e}`).join("\n")
          : green(`${s.nodes} nodes are valid.`),
      }
    }
    return lintResult(cwd, rest, { ...v, preset: "semantic" })
  }
  if (action !== "init") throw new CliError("Use kaiwen semantic init, validate or inspect.")
  const project = findProject(cwd)
  if (!project) throw new CliError("No package.json found here or above.")
  const native = detectPlatform(project.pkg) === "expo"
  const file = join(project.root, "src/semantic-provider.tsx")
  if (existsSync(file)) throw new CliError(`${file} already exists.`)
  const enabled = native
    ? "__DEV__"
    : project.pkg.devDependencies?.vite || project.pkg.dependencies?.vite
      ? "import.meta.env.DEV"
      : 'process.env.NODE_ENV !== "production"'
  save(
    project.root,
    "src/semantic-provider.tsx",
    `import { SemanticUIProvider } from "@kaiwen-ui/semantic"
import type { ReactNode } from "react"

/**
 * Development only by default. Without a store, every semantic hook does nothing.
 * Before you enable it in production, decide what \`authorize\` and \`confirm\` should do.
 */
export function SemanticProvider({ children }: { children: ReactNode }) {
  return <SemanticUIProvider enabled={${enabled}}>{children}</SemanticUIProvider>
}
`,
  )
  const needs = project.pkg.dependencies?.["@kaiwen-ui/semantic"]
    ? []
    : ["Add the package: npm install @kaiwen-ui/semantic"]
  const next = [
    ...needs,
    "Wrap your app in <SemanticProvider> from src/semantic-provider.tsx",
    'Mark pages with <SemanticPage id="page.home" title="Home"> and controls with semanticId',
  ]
  return {
    code: 0,
    data: { file, next },
    text: [`Created ${file}`, ...next.map((n, i) => `${i + 1}. ${n}`)].join("\n"),
  }
}
async function lintResult(cwd: string, paths: string[], v: Values): Promise<Result> {
  const report = await lint({ cwd, paths, preset: v.preset, fix: v.fix })
  const max = v["max-warnings"] === undefined ? Infinity : number("--max-warnings", v["max-warnings"], 0)
  const text = [
    ...Object.entries(Object.groupBy(report.messages, (m) => m.file)).map(
      ([file, list]) =>
        `${bold(file)}\n${table(list!.map((m) => [`  ${m.line}:${m.column}`, m.severity, m.message, dim(m.rule ?? "")]))}\n`,
    ),
    `${report.files} files, ${report.errors} errors, ${report.warnings} warnings${report.fixable && !v.fix ? `, ${report.fixable} fixable with --fix` : ""} (preset ${report.preset})`,
  ]
  return { code: report.errors || report.warnings > max ? 1 : 0, data: report, text: text.join("\n") }
}
async function benchmark(cwd: string, v: Values): Promise<Result> {
  const suite = one("--suite", v.suite ?? "semantic", ["semantic", "components"])
  const samples = number("--samples", v.samples, 0) || undefined
  const cases =
    suite === "semantic"
      ? semanticCases(v.sizes?.split(",").map((s) => number("--sizes", s, 0)))
      : await (await import("./bench/components.ts")).componentCases(cwd)
  const cpu = cpus()[0]?.model.trim()
  const report = await runCases(
    samples ? cases.map((c) => ({ ...c, samples })) : cases,
    {
      library: manifest.version,
      platform: "node",
      runtime: `Node.js ${process.versions.node}`,
      os: `${os()} ${release()} ${arch()}`,
      ...(cpu && { hardware: `${cpu}, ${cpus().length} threads` }),
      mode: process.env.NODE_ENV === "production" ? "production" : "development",
    },
    {
      limitations:
        suite === "semantic"
          ? [
              "Measures the registry without React rendering.",
              "Timings depend on the machine; compare runs from the same one.",
            ]
          : ["Server rendering only. Layout, paint and interaction need the Performance Lab in a browser."],
      onResult: (r, done, total) => {
        if (process.stderr.isTTY) process.stderr.write(`\r${done}/${total} ${r.id}\u001b[K`)
      },
    },
  )
  if (process.stderr.isTTY) process.stderr.write("\r\u001b[K")
  if (v.out) save(cwd, v.out, `${JSON.stringify(report, null, 2)}\n`)
  const ms = (n: number) => n.toFixed(n < 0.1 ? 4 : 2)
  const text = [
    table([
      ["Case", "Median ms", "p95 ms", "Samples"],
      ...report.results.map((r) => [r.id, ms(r.median), ms(r.p95), `${r.samples}×${r.iterations}`]),
    ]),
    "",
    dim(
      `${report.environment.runtime}, ${report.environment.os}, ${report.environment.hardware ?? "unknown hardware"}, ${report.environment.mode}`,
    ),
  ]
  if (!v.baseline) return { code: 0, data: report, text: text.join("\n") }
  const comparison = compareReports(
    readJson<BenchmarkReport>(resolve(cwd, v.baseline)),
    report,
    number("--threshold", v.threshold, 0.25),
  )
  const slower = comparison.filter((c) => c.verdict === "slower")
  text.push(
    "",
    ...comparison
      .filter((c) => c.verdict !== "same")
      .map(
        (c) =>
          `${c.verdict === "slower" ? red("slower") : green("faster")} ${c.id}: ${ms(c.before)} → ${ms(c.after)} ms`,
      ),
    slower.length ? "" : green("No regression."),
  )
  return { code: slower.length ? 1 : 0, data: { report, comparison }, text: text.join("\n") }
}
const clients = {
  claude: [".mcp.json", "mcpServers"],
  cursor: [".cursor/mcp.json", "mcpServers"],
  vscode: [".vscode/mcp.json", "servers"],
} as const
function mcpInit(cwd: string, v: Values): Result {
  const [file, key] = clients[one("--client", v.client ?? "claude", ["claude", "cursor", "vscode"])]
  const path = join(findProject(cwd)?.root ?? cwd, file)
  const config = existsSync(path) ? readJson<Record<string, Record<string, unknown>>>(path) : {}
  const entry = { command: "npx", args: ["-y", "@kaiwen-ui/mcp"] }
  const before = config[key]?.["kaiwen-ui"]
  if (before && JSON.stringify(before) !== JSON.stringify(entry))
    throw new CliError(`${path} already has a different "kaiwen-ui" server. Change it by hand.`)
  save(
    cwd,
    path,
    `${JSON.stringify({ ...config, [key]: { ...config[key], "kaiwen-ui": entry } }, null, 2)}\n`,
  )
  return {
    code: 0,
    data: { file: path, server: entry },
    text: `Added kaiwen-ui to ${path}. The server only reads library information.`,
  }
}

export async function run(argv: string[], cwd = process.cwd()): Promise<Result & { json: boolean }> {
  let parsed
  try {
    parsed = parseArgs({ args: argv, options, allowPositionals: true })
  } catch (e) {
    throw new CliError((e as Error).message)
  }
  const { values: v, positionals } = parsed
  const json = v.json || (v.format !== undefined && one("--format", v.format, ["json", "text"]) === "json")
  const [command, ...rest] = positionals
  const result = await (async (): Promise<Result> => {
    if (v.version) return { code: 0, data: { version: manifest.version }, text: manifest.version }
    if (!command || v.help || command === "help") return { code: 0, data: { help }, text: help }
    const query = { platform: v.platform as Platform | undefined, category: v.category }
    switch (command) {
      case "list": {
        const what = one("The list", rest[0] ?? "components", [...Object.keys(kinds), "starters", "guides"])
        if (what === "starters")
          return {
            code: 0,
            data: starters,
            text: table(starters.map((s) => [s.id, s.platforms.join(", "), s.description[0]])),
          }
        if (what === "guides")
          return {
            code: 0,
            data: docs.map(({ body: _, ...d }) => d),
            text: table(docs.map((d) => [d.id, d.description])),
          }
        if (query.platform) one("--platform", query.platform, ["web", "desktop", "ios", "android"])
        const items = manifest.items.filter(
          (i) =>
            i.kind === kinds[what] &&
            (!query.platform || i.platforms.includes(query.platform)) &&
            (!query.category || i.category === query.category),
        )
        return { code: 0, data: items.map(brief), text: rows(items) }
      }
      case "search": {
        const kind = rest.length > 1 && rest[0]! in kinds ? kinds[rest.shift()!] : undefined
        if (!rest.length)
          throw new CliError('Say what to look for: kaiwen search components "audio recorder"')
        const items = searchItems(rest.join(" "), { ...query, kind }, number("--limit", v.limit, 20))
        return { code: items.length ? 0 : 1, data: items.map(brief), text: rows(items) }
      }
      case "info":
        if (!rest[0]) throw new CliError("Name an item: kaiwen info button")
        return info(rest[0])
      case "guide": {
        const d = docs.find((g) => g.id === rest[0])
        if (!d) throw new CliError(`Guides: ${docs.map((g) => g.id).join(", ")}.`)
        return { code: 0, data: d, text: `# ${d.title}\n\n${d.body}` }
      }
      case "create": {
        if (!rest[0]) throw new CliError("Name a directory: kaiwen create my-app")
        const r = create({
          directory: resolve(cwd, rest[0]),
          platform: v.platform,
          starter: v.starter,
          semantic: v.semantic,
          install: v.install,
          packages: v.packages && resolve(cwd, v.packages),
          packageManager: v.pm ? one("--pm", v.pm, ["npm", "pnpm", "yarn", "bun"] as const) : undefined,
        })
        return {
          code: 0,
          data: r,
          text: `Created ${r.directory} (${r.starter}, ${r.platform}).\n\n${r.next.map((n) => `  ${n}`).join("\n")}`,
        }
      }
      case "lint":
        return lintResult(cwd, rest, v)
      case "theme":
        return theme(cwd, rest, v)
      case "semantic":
        return semantic(cwd, rest, v)
      case "benchmark":
        return benchmark(cwd, v)
      case "doctor": {
        const c = doctor(cwd)
        return {
          code: c.some((i) => i.status === "error") ? 1 : 0,
          data: c,
          text: table(c.map((i) => [i.status, i.name, i.detail])),
        }
      }
      case "mcp":
        if (rest[0] !== "init") throw new CliError("Use kaiwen mcp init.")
        return mcpInit(cwd, v)
      default:
        throw new CliError(`Unknown command "${command}". Run kaiwen --help.`)
    }
  })()
  return { ...result, json }
}
