// Generates packages/manifest/src/generated/manifest.json from the TypeScript sources.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { basename, dirname, relative, resolve } from "node:path"
import { Node, Project, SyntaxKind, type ExportedDeclarations, type SourceFile, type Type } from "ts-morph"
import type { ItemKind, ManifestItem, Platform, PropInfo, Source, UpstreamInventory } from "../packages/manifest/src/types.ts"
import { accessibility, fileCategories, itemMeta, uiMeta } from "../packages/manifest/meta.ts"
import { templates } from "../packages/templates/src/catalog.ts"
import { registryName } from "../packages/manifest/src/registry.ts"
import { starters } from "../packages/manifest/src/starters.ts"

const root = resolve(".").replaceAll("\\", "/")
const rel = (path: string) => relative(root, path).replaceAll("\\", "/")
const json = (path: string) => JSON.parse(readFileSync(path, "utf8"))
const upstream: UpstreamInventory = json("packages/manifest/src/generated/upstream.json")
export const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2").toLowerCase()
const title = (id: string) => id.split("-").map((w) => (["ai", "api", "otp", "ui", "rtl"].includes(w) ? w.toUpperCase() : w[0]!.toUpperCase() + w.slice(1))).join(" ")

const project = new Project({ tsConfigFilePath: "tsconfig.base.json", skipAddingFilesFromTsConfig: true, compilerOptions: { noEmit: true } })
const packages: { dir: string; name: string; platforms: Platform[]; entries: string[] }[] = [
  { dir: "web", name: "@kaiwen/ui", platforms: ["web", "desktop"], entries: ["index.ts", "audio/index.ts", "ai/index.ts", "audio/orb.tsx", "ai/response.tsx", "ui/chart.tsx", "ui/form.tsx"] },
  { dir: "desktop", name: "@kaiwen/ui-desktop", platforms: ["desktop", "web"], entries: ["index.ts"] },
  { dir: "native", name: "@kaiwen/ui-native", platforms: ["ios", "android"], entries: ["index.ts", ...(existsSync("packages/native/src/templates/index.ts") ? ["templates/index.ts"] : [])] },
  { dir: "templates", name: "@kaiwen/ui-templates", platforms: ["web", "desktop"], entries: ["index.ts"] },
  { dir: "semantic", name: "@kaiwen/ui-semantic", platforms: ["web", "desktop", "ios", "android"], entries: ["index.ts"] },
  { dir: "inspector", name: "@kaiwen/ui-inspector", platforms: ["web", "desktop"], entries: ["index.ts"] },
  { dir: "core", name: "@kaiwen/ui-core", platforms: ["web", "desktop", "ios", "android"], entries: ["index.ts"] },
]
const exportsMap: Record<string, string> = { "index.ts": "", "audio/index.ts": "/audio", "ai/index.ts": "/ai", "audio/orb.tsx": "/orb", "ai/response.tsx": "/response", "ui/chart.tsx": "/chart", "ui/form.tsx": "/form", "templates/index.ts": "/templates" }
const entryFiles = packages.flatMap((p) => p.entries.map((e) => project.addSourceFileAtPath(`packages/${p.dir}/src/${e}`)))
void entryFiles
project.resolveSourceFileDependencies()

const own = (path: string) => path.startsWith(`${root}/packages/`) && !path.includes("/node_modules/")
const cleanType = (t: string) => t.replace(/import\("[^"]*"\)\./g, "").replace(/React\./g, "").replace(/\s+\|\s+undefined\b/g, "").replace(/\bundefined\s+\|\s+/g, "").replace(/\s+/g, " ")
const unwrap = (d: Node): Node | undefined => {
  if (Node.isFunctionDeclaration(d)) return d
  if (!Node.isVariableDeclaration(d)) return undefined
  const init = d.getInitializer()
  if (Node.isCallExpression(init)) return init.getArguments().find((a) => Node.isArrowFunction(a) || Node.isFunctionExpression(a)) ?? init
  return init
}
const jsdoc = (d: Node): string => {
  const owner = Node.isVariableDeclaration(d) ? d.getVariableStatement() : d
  return owner && Node.isJSDocable(owner) ? owner.getJsDocs().map((x) => x.getDescription().trim()).join(" ").replace(/\s+/g, " ") : ""
}
const returnsJsx = (d: ExportedDeclarations) => {
  const t = d.getType()
  return t.getCallSignatures().some((s) => /Element|ReactNode|ReactElement/.test(s.getReturnType().getText())) || /ExoticComponent|FC</.test(t.getText())
}
function propsOf(d: ExportedDeclarations): PropInfo[] {
  const sig = d.getType().getCallSignatures()[0]
  const param = sig?.getParameters()[0]
  if (!param) return []
  const type: Type = param.getTypeAtLocation(d)
  if (type.isUnion() && !type.isObject()) return []
  const defaults = new Map<string, string>()
  const fn = unwrap(d)
  const first = fn && (Node.isFunctionDeclaration(fn) || Node.isArrowFunction(fn) || Node.isFunctionExpression(fn)) ? fn.getParameters()[0]?.getNameNode() : undefined
  if (Node.isObjectBindingPattern(first)) for (const e of first.getElements()) if (e.getInitializer()) defaults.set(e.getPropertyNameNode()?.getText().replace(/['"]/g, "") ?? e.getName(), e.getInitializer()!.getText())
  return type.getProperties().flatMap((p): PropInfo[] => {
    const decl = p.getDeclarations()[0]
    const variant = decl && /class-variance-authority/.test(decl.getSourceFile().getFilePath())
    if (!decl || (!own(decl.getSourceFile().getFilePath()) && !variant)) return []
    const doc = Node.isJSDocable(decl) ? decl.getJsDocs().map((x) => x.getDescription().trim()).join(" ").replace(/\s+/g, " ") : ""
    return [{ name: p.getName(), type: cleanType(p.getTypeAtLocation(d).getText(d)).slice(0, 240), optional: p.isOptional() || defaults.has(p.getName()), ...(defaults.has(p.getName()) && { default: defaults.get(p.getName()) }), ...(doc && { description: doc }) }]
  }).sort((a, b) => Number(a.optional) - Number(b.optional))
}
function variantsOf(file: SourceFile): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const call of file.getDescendantsOfKind(SyntaxKind.CallExpression)) {
    if (call.getExpression().getText() !== "cva") continue
    const config = call.getArguments()[1]
    const variants = Node.isObjectLiteralExpression(config) ? config.getProperty("variants") : undefined
    const value = Node.isPropertyAssignment(variants) ? variants.getInitializer() : undefined
    if (Node.isObjectLiteralExpression(value)) for (const v of value.getProperties()) if (Node.isPropertyAssignment(v) && Node.isObjectLiteralExpression(v.getInitializer())) out[v.getName()] ??= v.getInitializerIfKindOrThrow(SyntaxKind.ObjectLiteralExpression).getProperties().map((o) => (Node.isPropertyAssignment(o) ? o.getName().replace(/['"]/g, "") : "")).filter(Boolean)
  }
  return out
}
const externals = (file: SourceFile) => [...new Set(file.getImportDeclarations().map((i) => i.getModuleSpecifierValue()).filter((s) => !s.startsWith(".")).map((s) => (s[0] === "@" ? s.split("/").slice(0, 2).join("/") : s.split("/")[0]!)))].filter((d) => d !== "react").sort()
const tokenNames = "background|foreground|surface(?:-\\w+)?|sidebar|toolbar|popover|card|muted|accent|primary|secondary|destructive|success|warning|info|brand|border|separator|input|ring|audio-wave(?:-active)?|chart-\\d|subtle-foreground"
const tokensOf = (text: string) => [...new Set([...text.matchAll(/var\(--([\w-]+)/g)].map((m) => m[1]!).concat([...text.matchAll(new RegExp(`(?:bg|text|border|ring|fill|stroke|divide|outline)-((?:${tokenNames})(?:-foreground)?)\\b`, "g"))].map((m) => m[1]!)))].filter((t) => !t.startsWith("radix") && !t.startsWith("tw-")).sort()

const testText = packages.map((p) => ({ dir: p.dir, text: project.getDirectory(`packages/${p.dir}/src`) ? readTests(`packages/${p.dir}/src`) : "" }))
function readTests(dir: string): string {
  return project.addSourceFilesAtPaths([`${dir}/**/*.test.tsx`, `${dir}/**/*.test.ts`]).map((f) => f.getFullText()).join("\n")
}
const exampleFiles = project.addSourceFilesAtPaths(["packages/examples/src/*.tsx", "!packages/examples/src/*.test.tsx", "apps/mobile/src/examples/*.tsx"])
const usages = new Map<string, string>()
const exampleIndex = { web: [] as [string, string, string][], native: [] as [string, string, string][] }
for (const file of exampleFiles) for (const [name, [d]] of file.getExportedDeclarations()) {
  if (!d || !name.endsWith("Example")) continue
  const statement = Node.isVariableDeclaration(d) ? d.getVariableStatementOrThrow() : d
  const native = file.getFilePath().includes("/apps/mobile/")
  const id = `${native ? "native/" : ""}${kebab(name.slice(0, -7))}`
  exampleIndex[native ? "native" : "web"].push([id, basename(file.getFilePath()), name])
  // Carry along the imports and file-level data that the example refers to, so the snippet runs as shown.
  const names = (text: string) => new Set(text.match(/[A-Za-z_$][\w$]*/g))
  const parts = [statement.getText()]
  const local = file.getStatements().filter((s) => s !== statement && !Node.isImportDeclaration(s) && !s.getText().startsWith("export"))
  for (let added = true; added; ) {
    added = false
    const used = names(parts.join("\n"))
    for (const s of local) if (!parts.includes(s.getText()) && Node.isVariableStatement(s) && s.getDeclarations().some((v) => used.has(v.getName()))) { parts.unshift(s.getText()); added = true }
  }
  const used = names(parts.join("\n"))
  const imports = file.getImportDeclarations().flatMap((i) => {
    const namespace = i.getNamespaceImport()?.getText()
    if (namespace) return used.has(namespace) ? [`import * as ${namespace} from "${i.getModuleSpecifierValue()}"`] : []
    const list = i.getNamedImports().filter((n) => used.has(n.getName())).map((n) => n.getText())
    return list.length ? [`import ${i.isTypeOnly() ? "type " : ""}{ ${list.join(", ")} } from "${i.getModuleSpecifierValue()}"`] : []
  })
  usages.set(id, `${imports.join("\n")}\n\n${parts.join("\n\n")}`.replaceAll('import { silence } from "./silence.ts"\n', "").replaceAll("silence", '"/recording.wav"').trim())
}
const generated: [string, string][] = []
{
  const web = exampleIndex.web
  const files = [...new Set(web.map(([, f]) => f))].sort()
  generated.push(["packages/examples/src/generated.ts", `// Generated by scripts/build-manifest.ts.\nimport type { ComponentType } from "react"\n\ntype Loader = () => Promise<{ default: ComponentType }>\nexport const examples: Record<string, Loader> = {\n${files.flatMap((f) => web.filter((l) => l[1] === f).map(([id, , n]) => `  ${JSON.stringify(id)}: () => import("./${f}").then((m) => ({ default: m.${n} })),`)).join("\n")}\n}\n`])
  const native = exampleIndex.native
  generated.push(["apps/mobile/src/examples/generated.ts", `// Generated by scripts/build-manifest.ts.\nimport type { ComponentType } from "react"\nimport * as components from "./components.tsx"\nimport * as layouts from "./layouts.tsx"\n\nexport const examples: Record<string, ComponentType> = {\n${native.map(([id, f, n]) => `  ${JSON.stringify(id.slice(7))}: ${f.slice(0, -4)}.${n},`).join("\n")}\n}\n`])
  generated.push(["apps/mobile/src/stories/components.stories.tsx", `// Generated by scripts/build-manifest.ts.\nimport type { Meta } from "@storybook/react-native"\nimport * as components from "../examples/components.tsx"\nimport * as layouts from "../examples/layouts.tsx"\n\nexport default { title: "Components" } satisfies Meta\n${native.map(([, f, n]) => `export const ${n.slice(0, -7)} = { render: () => <${f.slice(0, -4)}.${n} /> }`).join("\n")}\n`])
}
for (const [target, body] of generated) {
  if (!process.argv.includes("--check")) { mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, body) }
  else if (!existsSync(target) || readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== body) { console.error(`${target} is out of date. Run pnpm generate.`); process.exit(1) }
}

const items: ManifestItem[] = []
const itemOfFileExport = new Map<string, string>()
const sourceOf = (id: string, file: SourceFile): Pick<ManifestItem, "source" | "adaptationStatus"> => {
  const candidates = upstream.items.filter((i) => i.kind !== "block" && i.local.includes(id) && (i.status === "adapted" || i.status === "reimplemented"))
  const hit = candidates[0]
  if (!hit) return { source: { id: "kaiwen", license: "MIT" }, adaptationStatus: "original" }
  const s = upstream.sources[hit.source]
  const url = /(https:\/\/\S+)/.exec(file.getFullText().slice(0, 300))?.[1] ?? `https://github.com/${s.repo}/blob/${s.revision}/${hit.path}`
  return { source: { id: hit.source, component: hit.name, revision: s.revision, url, license: s.license } satisfies Source, adaptationStatus: hit.status as "adapted" | "reimplemented" }
}
const hookLike = (n: string) => /^use[A-Z]/.test(n)
for (const pkg of packages) {
  const seen = new Set<string>()
  for (const entry of pkg.entries) {
    const index = project.getSourceFileOrThrow(`packages/${pkg.dir}/src/${entry}`)
    const groups = new Map<SourceFile, [string, ExportedDeclarations][]>()
    for (const [name, [d]] of index.getExportedDeclarations()) {
      if (!d || !own(d.getSourceFile().getFilePath()) || !d.getSourceFile().getFilePath().includes(`/packages/${pkg.dir}/`) || seen.has(name)) continue
      if (Node.isInterfaceDeclaration(d) || Node.isTypeAliasDeclaration(d)) continue
      seen.add(name)
      groups.set(d.getSourceFile(), [...(groups.get(d.getSourceFile()) ?? []), [name, d]])
    }
    for (const [file, list] of groups) {
      const path = rel(file.getFilePath())
      const inner = path.replace(/^packages\//, "").replace("/src/", "/").replace(/\.tsx?$/, "")
      const base = basename(path).replace(/\.tsx?$/, "")
      const whole = Boolean(uiMeta[base]) && (/\/ui\//.test(path) || ["audio", "ai"].some((d) => path.includes(`/${d}/`)))
      const prefix = pkg.dir === "native" ? "native/" : ""
      const category = (whole && uiMeta[base]![0]) || Object.entries(fileCategories).find(([k]) => inner === k || inner.startsWith(`${k}/`))?.[1] || "utility"
      const text = file.getFullText()
      const common = { package: pkg.name, import: pkg.name + (exportsMap[entry] ?? ""), platforms: pkg.platforms, dependencies: externals(file), file: path, related: [], overlaps: [], stability: "beta" as const, registry: undefined }
      const push = (id: string, name: string, kind: ItemKind, description: string, decls: [string, ExportedDeclarations][], body: string) => {
        const usage = usages.get(id)
        const tests = testText.find((t) => t.dir === pkg.dir)!.text
        items.push({
          id, name, kind, ...common, category, description, exports: decls.map(([n]) => n), props: kind === "component" || kind === "block" || kind === "layout" ? propsOf(decls[0]![1]) : [], variants: whole ? variantsOf(file) : {}, uses: [], tokens: tokensOf(body),
          install: pkg.dir === "native" ? `npx expo install ${pkg.name}` : `pnpm add ${pkg.name}`, usage, accessibility: accessibility[id] ?? [], localized: /\buse(T|Locale|Text)\(/.test(body), ...sourceOf(id, file),
          documentationStatus: usage && description ? "documented" : "api-only", testStatus: decls.some(([n]) => new RegExp(`\\b${n}\\b`).test(tests)) ? "tested" : usage && pkg.dir !== "native" && exampleIndex.web.some(([e]) => e === id) ? "smoke" : "untested",
        })
        for (const [n] of decls) itemOfFileExport.set(`${path}#${n}`, id)
      }
      const main = (id: string) => list.find(([n]) => kebab(n) === id) ?? list.find(([, d]) => returnsJsx(d)) ?? list[0]!
      if (whole) {
        const m = main(base)
        push(`${prefix}${base}`, title(base), "component", jsdoc(m[1]) || uiMeta[base]![1], [m, ...list.filter((l) => l !== m)], text)
        continue
      }
      for (const entry of list) {
        const [name, d] = entry
        const component = /^[A-Z][a-z]/.test(name) && returnsJsx(d)
        const callable = d.getType().getCallSignatures().length > 0
        if (!component && !callable) continue
        const kind: ItemKind = component ? (inner.startsWith("templates/layouts") || inner.startsWith("native/templates/layouts") ? "layout" : inner.startsWith("templates/blocks") ? "block" : inner.startsWith("native/templates") ? "template" : "component") : hookLike(name) ? "hook" : /Adapter$|Transport$|Recorder$|Bridge$/.test(name) || category === "adapters" ? "adapter" : "utility"
        if (inner.startsWith("native/templates/") && kind === "template") continue
        push(`${prefix}${kebab(name)}`, component ? title(kebab(name)) : name, kind, jsdoc(d) || (itemMeta[`${prefix}${kebab(name)}`] ?? ""), [entry], d.getText())
      }
    }
  }
}
// Templates come from their catalogs, with the page family as the source file.
const familyTests = testText.find((t) => t.dir === "templates")!.text.length > 0
for (const t of templates) {
  const path = `packages/templates/src/pages/${t.family}.tsx`
  const file = project.addSourceFileAtPath(path)
  const text = file.getFullText()
  items.push({ id: `template/${t.id}`, name: t.title[0], titleTr: t.title[1], kind: "template", package: "@kaiwen/ui-templates", import: "@kaiwen/ui-templates", exports: [], category: t.category, description: t.description[0], descriptionTr: t.description[1], platforms: ["web", "desktop"], props: [], variants: {}, dependencies: externals(file), uses: [], overlaps: [], related: [], tokens: tokensOf(text), file: path, install: "pnpm add @kaiwen/ui-templates", usage: `const Page = React.lazy(getTemplate("${t.id}")!.load)`, accessibility: [], localized: true, source: { id: "kaiwen", license: "MIT" }, stability: "beta", adaptationStatus: "original", documentationStatus: "documented", testStatus: familyTests ? "tested" : "untested", family: t.family })
}
if (existsSync("packages/native/src/templates/catalog.ts")) {
  const { mobileTemplates } = (await import("../packages/native/src/templates/catalog.ts")) as { mobileTemplates: { id: string; title: readonly [string, string]; description: readonly [string, string]; file: string }[] }
  const tests = testText.find((t) => t.dir === "native")!.text
  for (const t of mobileTemplates) {
    const path = `packages/native/src/templates/${t.file}`
    const file = project.addSourceFileAtPath(path)
    items.push({ id: `native/template/${t.id}`, name: t.title[0], titleTr: t.title[1], kind: "template", package: "@kaiwen/ui-native", import: "@kaiwen/ui-native/templates", exports: [], category: "mobile", description: t.description[0], descriptionTr: t.description[1], platforms: ["ios", "android"], props: [], variants: {}, dependencies: externals(file), uses: [], overlaps: [], related: [], tokens: tokensOf(file.getFullText()), file: path, install: "npx expo install @kaiwen/ui-native", usage: `const Screen = screens["${t.id}"]`, accessibility: [], localized: true, source: { id: "kaiwen", license: "MIT" }, stability: "beta", adaptationStatus: "original", documentationStatus: "documented", testStatus: /mobileTemplates/.test(tests) ? "tested" : "untested" })
  }
}
// Relations.
const byId = new Map(items.map((i) => [i.id, i]))
if (byId.size !== items.length) throw new Error(`Duplicate ids: ${items.map((i) => i.id).filter((id, n, all) => all.indexOf(id) !== n).join(", ")}`)
for (const item of items) {
  const file = project.getSourceFileOrThrow(item.file)
  const single = item.exports.length === 1 && item.kind !== "template" ? file.getExportedDeclarations().get(item.exports[0]!)?.[0]?.getText() : undefined
  const names = new Set<string>()
  for (const imp of file.getImportDeclarations()) {
    const target = imp.getModuleSpecifierSourceFile()
    if (!target || !own(target.getFilePath())) continue
    for (const n of imp.getNamedImports()) {
      if (n.isTypeOnly() || imp.isTypeOnly()) continue
      const local = n.getAliasNode()?.getText() ?? n.getName()
      if (single && !new RegExp(`\\b${local}\\b`).test(single)) continue
      const d = target.getExportedDeclarations().get(n.getName())?.[0]
      const id = d && itemOfFileExport.get(`${rel(d.getSourceFile().getFilePath())}#${n.getName()}`)
      if (id && id !== item.id) names.add(id)
    }
  }
  if (single) for (const [key, id] of itemOfFileExport) { const [p, n] = key.split("#"); if (p === item.file && id !== item.id && new RegExp(`<${n}\\b|\\b${n}\\(`).test(single)) names.add(id) }
  item.uses = [...names].sort()
  if (/^packages\/(web|desktop|templates|native|core)\/src\/(?!catalog|templates\/catalog)/.test(item.file)) item.registry = registryName(item.id)
  const twin = item.id.startsWith("native/") ? item.id.slice(7) : `native/${item.id}`
  if (byId.has(twin)) item.overlaps = [twin]
  item.related = items.filter((o) => o !== item && o.kind === item.kind && o.category === item.category && o.package === item.package).map((o) => o.id).slice(0, 6)
}
for (const s of starters) for (const [id, ids] of [["template/", s.pages], ["native/template/", s.mobilePages ?? []]] as const) for (const p of ids) if (!byId.has(id + p)) throw new Error(`Starter ${s.id} refers to missing template ${p}`)
items.sort((a, b) => a.id.localeCompare(b.id))
const out = JSON.stringify({ version: json("packages/manifest/package.json").version, items }, null, 1) + "\n"
const target = "packages/manifest/src/generated/manifest.json"
const guides = readdirSync("docs/guides").filter((f) => f.endsWith(".md")).sort().map((f) => {
  const [, order, title, description, body] = /^---\norder: (\d+)\ntitle: (.+)\ndescription: (.+)\n---\n+([\s\S]+)$/.exec(readFileSync(`docs/guides/${f}`, "utf8").replaceAll("\r\n", "\n")) ?? []
  if (!body) throw new Error(`docs/guides/${f} needs order, title and description`)
  return { order: Number(order), id: f.slice(0, -3), title, description, body }
}).sort((a, b) => a.order - b.order).map(({ order: _order, ...g }) => g)
const docsOut = JSON.stringify(guides, null, 1) + "\n"
const docsTarget = "packages/manifest/src/generated/docs.json"
if (process.argv.includes("--check")) {
  if ([[target, out], [docsTarget, docsOut]].some(([f, text]) => !existsSync(f!) || readFileSync(f!, "utf8").replaceAll("\r\n", "\n") !== text)) { console.error("The manifest is out of date. Run pnpm generate."); process.exit(1) }
} else { writeFileSync(target, out); writeFileSync(docsTarget, docsOut) }
const counts = Object.entries(Object.groupBy(items, (i) => `${i.package} ${i.kind}`)).map(([k, v]) => `${k}: ${v!.length}`)
console.log(counts.join("\n"))
const gaps = items.filter((i) => ["component", "block", "layout"].includes(i.kind) && (!i.description || !i.usage))
console.log(`Missing description: ${gaps.filter((i) => !i.description).map((i) => i.id).join(" ")}\nMissing usage: ${gaps.filter((i) => !i.usage).map((i) => i.id).join(" ")}`)
