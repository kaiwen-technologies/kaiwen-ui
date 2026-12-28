import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { validateTheme } from "@kaiwen-ui/tokens"
import {
  allDependencies,
  CliError,
  detectPlatform,
  findProject,
  installed,
  readConfig,
  readJson,
} from "./project.ts"

export interface Check {
  name: string
  status: "ok" | "warning" | "error"
  detail: string
}
const major = (v: string | null) => (v ? Number(/\d+/.exec(v)?.[0]) : NaN)
function* styles(dir: string, depth = 0): Generator<string> {
  if (depth > 5) return
  for (const f of readdirSync(dir)) {
    if (/^(node_modules|dist|out|build|release|\..+)$/.test(f)) continue
    const p = join(dir, f)
    if (statSync(p).isDirectory()) yield* styles(p, depth + 1)
    else if (f.endsWith(".css")) yield p
  }
}
/** Reads files only; nothing is run or changed. */
export function doctor(cwd: string): Check[] {
  const checks: Check[] = []
  const add = (name: string, status: Check["status"], detail: string) => checks.push({ name, status, detail })
  add(
    "Node.js",
    major(process.versions.node) >= 22 ? "ok" : "error",
    `${process.versions.node}${major(process.versions.node) >= 22 ? "" : ", 22 or newer is required"}`,
  )
  const project = findProject(cwd)
  if (!project) throw new CliError("No package.json found here or above.")
  const { root, pkg } = project
  const deps = allDependencies(pkg)
  const platform = detectPlatform(pkg)
  add("Platform", "ok", platform)
  const need = (name: string, min: number, required = true) => {
    const v = installed(root, name)
    if (!v) {
      if (required) add(name, "error", "Not installed")
      return
    }
    add(
      name,
      major(v) >= min ? "ok" : "error",
      `${v}${major(v) >= min ? "" : `, ${min} or newer is required`}`,
    )
  }
  need("react", 19)
  need("tailwindcss", 4)
  if (platform === "expo") {
    need("react-native", 0)
    need("uniwind", 1)
  }
  const own = Object.keys(deps)
    .filter((d) => d.startsWith("@kaiwen-ui/"))
    .map((d) => [d, installed(root, d)] as const)
  const registry = existsSync(join(root, "components.json"))
  if (!own.length)
    add(
      "Kaiwen UI",
      registry ? "ok" : "warning",
      registry
        ? "Source components through components.json"
        : "No @kaiwen-ui/web package and no components.json",
    )
  else {
    const versions = new Set(own.map(([, v]) => v))
    const missing = own.filter(([, v]) => !v).map(([d]) => d)
    if (missing.length) add("Kaiwen UI", "error", `Not installed: ${missing.join(", ")}`)
    else
      add(
        "Kaiwen UI",
        versions.size === 1 ? "ok" : "warning",
        versions.size === 1
          ? `${own.length} packages at ${[...versions][0]}`
          : `Mixed versions: ${own.map(([d, v]) => `${d}@${v}`).join(", ")}`,
      )
    const css = [...styles(root)].map((f) => readFileSync(f, "utf8"))
    const entry = platform === "expo" ? "@kaiwen-ui/native/styles.css" : "@kaiwen-ui/web/styles.css"
    add(
      "Styles",
      css.some((c) => c.includes(entry)) ? "ok" : "error",
      css.some((c) => c.includes(entry))
        ? `${entry} is imported`
        : `Add @import "${entry}" after Tailwind in your main stylesheet`,
    )
    for (const [d] of own)
      if (
        ["@kaiwen-ui/desktop", "@kaiwen-ui/templates", "@kaiwen-ui/inspector"].includes(d) &&
        !css.some((c) => new RegExp(`@source[^;]+${d}/`).test(c))
      )
        add("Tailwind sources", "warning", `Add @source for ${d}, or its classes are not generated`)
  }
  const config = readConfig(root)
  for (const [locale, file] of Object.entries(config.messages ?? {}))
    add(`Messages ${locale}`, existsSync(join(root, file)) ? "ok" : "error", file)
  if (existsSync(join(root, "theme.json"))) {
    const issues = validateTheme(readJson(join(root, "theme.json")))
    const errors = issues.filter((i) => i.severity === "error")
    add(
      "theme.json",
      errors.length ? "error" : issues.length ? "warning" : "ok",
      errors[0]?.message ?? (issues.length ? `${issues.length} warnings` : "Valid"),
    )
  }
  return checks
}
