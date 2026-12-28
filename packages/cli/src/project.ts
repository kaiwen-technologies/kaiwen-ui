import { existsSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import type { StarterPlatform } from "@kaiwen-ui/manifest"

export class CliError extends Error {}
export interface PackageJson {
  name?: string
  version?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  [key: string]: unknown
}
export interface KaiwenConfig {
  platform?: "web" | "desktop" | "native"
  preset?: string
  /** Rule overrides for `kaiwen lint`, for example `{ "no-hardcoded-strings": "warn" }`. */
  rules?: Record<string, unknown>
  /** Catalog files per language, for the message-keys rule: `{ "en": "src/messages/en.json" }`. */
  messages?: Record<string, string>
  ignore?: string[]
}
export function readJson<T>(path: string): T {
  let text: string
  try {
    text = readFileSync(path, "utf8")
  } catch {
    throw new CliError(`Cannot read ${path}.`)
  }
  try {
    return JSON.parse(text.replace(/^\uFEFF/, "")) as T
  } catch (e) {
    throw new CliError(`${path} is not valid JSON: ${(e as Error).message}`)
  }
}
export function findProject(cwd: string): { root: string; pkg: PackageJson } | null {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    if (existsSync(join(dir, "package.json"))) return { root: dir, pkg: readJson(join(dir, "package.json")) }
    if (dirname(dir) === dir) return null
  }
}
export const readConfig = (root: string): KaiwenConfig =>
  existsSync(join(root, "kaiwen.config.json")) ? readJson(join(root, "kaiwen.config.json")) : {}
export const allDependencies = (pkg: PackageJson): Record<string, string> => ({
  ...pkg.devDependencies,
  ...pkg.dependencies,
})
export function detectPlatform(pkg: PackageJson): StarterPlatform {
  const deps = allDependencies(pkg)
  return deps.expo || deps["react-native"]
    ? "expo"
    : deps["@tauri-apps/api"]
      ? "tauri"
      : deps.electron
        ? "electron"
        : "web"
}
export const presetFor = (platform: StarterPlatform) =>
  ({ web: "web", tauri: "desktop", electron: "desktop", expo: "native" })[platform] as
    "web" | "desktop" | "native"
/** Version of an installed package, walking up like Node does. */
export function installed(root: string, name: string): string | null {
  for (let dir = root; ; dir = dirname(dir)) {
    const file = join(dir, "node_modules", name, "package.json")
    if (existsSync(file)) return readJson<PackageJson>(file).version ?? null
    if (dirname(dir) === dir) return null
  }
}
