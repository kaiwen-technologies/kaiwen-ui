// Builds the shadcn registry from the package sources: `tsx --conditions=source scripts/build-registry.ts <out>`.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { basename, relative, resolve } from "node:path"
import { format } from "prettier"
import { registryItemSchema, registrySchema } from "shadcn/schema"
import { Node, Project, type SourceFile } from "ts-morph"
import {
  listItems,
  manifest,
  registryName,
  registryUrl,
  type ManifestItem,
} from "../packages/manifest/src/index.ts"

const out = resolve(process.argv[2] ?? "registry")
const root = resolve(".").replaceAll("\\", "/")
const rel = (path: string) => relative(root, path).replaceAll("\\", "/")
const json = (path: string) => JSON.parse(readFileSync(path, "utf8"))
type Item = Record<string, unknown> & { name: string }
const home = "https://ui.kaiwen.com.tr"
const alias = "@/registry/default"

/** Destination inside the consumer project, relative to its ui, lib, hooks and components folders. */
const places: [RegExp, string, string][] = [
  [/^packages\/core\/src\/(.+)$/, "lib/kaiwen/core/$1", "registry:lib"],
  [/^packages\/tokens\/src\/(.+)$/, "lib/kaiwen/tokens/$1", "registry:lib"],
  [/^packages\/(?:web|native)\/src\/ui\/(.+)$/, "ui/$1", "registry:ui"],
  [/^packages\/(?:web|native)\/src\/lib\/(.+)$/, "lib/kaiwen/$1", "registry:lib"],
  [/^packages\/web\/src\/hooks\/(.+)$/, "hooks/$1", "registry:hook"],
  [/^packages\/web\/src\/theme\/(.+)$/, "components/kaiwen/$1", "registry:component"],
  [/^packages\/web\/src\/(audio|ai)\/(.+)$/, "components/$1/$2", "registry:component"],
  [/^packages\/desktop\/src\/(.+)$/, "components/desktop/$1", "registry:component"],
  [/^packages\/templates\/src\/(blocks|pages)\/(.+)$/, "components/$1/$2", "registry:component"],
  [/^packages\/templates\/src\/(layouts\.tsx)$/, "components/$1", "registry:component"],
  [/^packages\/templates\/src\/(.+)$/, "lib/kaiwen/templates/$1", "registry:lib"],
  [/^packages\/native\/src\/mobile\/(.+)$/, "components/mobile/$1", "registry:component"],
  [/^packages\/native\/src\/templates\/(.+)$/, "components/screens/$1", "registry:component"],
  [/^packages\/native\/src\/(theme\.tsx|expo\.ts)$/, "components/kaiwen/$1", "registry:component"],
]
function place(path: string): [string, string] {
  for (const [pattern, to, type] of places) if (pattern.test(path)) return [path.replace(pattern, to), type]
  throw new Error(`No registry destination for ${path}`)
}
const project = new Project({
  tsConfigFilePath: "tsconfig.base.json",
  skipAddingFilesFromTsConfig: true,
  compilerOptions: { noEmit: true },
})
project.addSourceFilesAtPaths(
  ["core", "tokens", "web", "desktop", "templates", "native"].flatMap((p) => [
    `packages/${p}/src/**/*.{ts,tsx}`,
    `!packages/${p}/src/**/*.test.*`,
    `!packages/${p}/src/test/**`,
  ]),
)
const own = (f: SourceFile | undefined): f is SourceFile =>
  !!f && f.getFilePath().startsWith(`${root}/packages/`)

const catalog = readFileSync("pnpm-workspace.yaml", "utf8")
const versions: Record<string, string> = {}
for (const p of ["core", "tokens", "web", "desktop", "templates", "native"]) {
  const pkg = json(`packages/${p}/package.json`)
  for (const [n, v] of Object.entries<string>({
    ...pkg.devDependencies,
    ...pkg.peerDependencies,
    ...pkg.dependencies,
  }))
    versions[n] ??= v === "catalog:" ? new RegExp(`"?${n}"?:\\s*"?([^"\\s]+)`).exec(catalog)![1]! : v
}
const provided = new Set(["react", "react-dom", "react-native", "expo"])
const isNative = (path: string) => path.startsWith("packages/native/")

/** Files in core and tokens refer to each other, so each package is one item. */
const wholePackages: Record<string, string> = { "packages/core/": "core", "packages/tokens/": "tokens" }
const names = new Map<string, string>()
function nameOf(path: string): string {
  for (const [prefix, name] of Object.entries(wholePackages)) if (path.startsWith(prefix)) return name
  if (names.has(path)) return names.get(path)!
  const whole = manifest.items.find(
    (i) =>
      i.file === path &&
      i.kind === "component" &&
      basename(path).replace(/\.tsx?$/, "") === i.id.replace(/^native\//, ""),
  )
  const name = whole
    ? registryName(whole.id)
    : `${path
        .replace(/^packages\//, "")
        .replace("/src/", "-")
        .replace(/\.tsx?$/, "")
        .replaceAll("/", "-")}-source`
  names.set(path, name)
  return name
}
/** The file that really declares an export, looking through index files. */
function origin(file: SourceFile, name: string): SourceFile {
  const d = file.getExportedDeclarations().get(name)?.[0]
  if (!d) throw new Error(`${rel(file.getFilePath())} does not export ${name}`)
  const found = Node.isSourceFile(d) ? d : d.getSourceFile()
  if (own(found)) return found
  // A library type that one of our files passes on.
  const via = project
    .getSourceFiles()
    .find(
      (f) =>
        !/\/index\.ts$/.test(f.getFilePath()) &&
        f
          .getExportDeclarations()
          .some((e) =>
            e.getNamedExports().some((n) => (n.getAliasNode()?.getText() ?? n.getName()) === name),
          ),
    )
  if (!via) throw new Error(`Nothing exports ${name}`)
  return via
}
const spec = (path: string) => `${alias}/${place(path)[0].replace(/\.tsx?$/, "")}`

/** The source file behind a package entry point such as `@kaiwen-ui/web/response`. */
function entryOf(specifier: string) {
  for (const dir of readdirSync("packages")) {
    const { name, exports } = JSON.parse(readFileSync(`packages/${dir}/package.json`, "utf8")) as {
      name: string
      exports?: Record<string, { source?: string }>
    }
    if (specifier !== name && !specifier.startsWith(`${name}/`)) continue
    const source = exports?.[`.${specifier.slice(name.length)}`]?.source
    if (source) return resolve("packages", dir, source)
  }
  throw new Error(`No package has the entry point ${specifier}`)
}
function convert(file: SourceFile) {
  const path = rel(file.getFilePath())
  const registry = new Set<string>()
  const npm = new Set<string>()
  const edits: [number, number, string][] = []
  const external = (s: string) => {
    const n = s.startsWith("@") ? s.split("/").slice(0, 2).join("/") : s.split("/")[0]!
    if (provided.has(n)) return
    if (n.startsWith("@kaiwen-ui/"))
      throw new Error(`${path} keeps an import of ${s}, which a consumer does not have`)
    if (!versions[n]) throw new Error(`${path} imports ${n}, which no package declares`)
    npm.add(isNative(path) ? n : `${n}@${versions[n]}`)
  }
  const link = (target: SourceFile) => {
    const t = rel(target.getFilePath())
    if (nameOf(t) !== nameOf(path)) registry.add(`@kaiwen-ui/${nameOf(t)}`)
    return spec(t)
  }
  for (const d of [...file.getImportDeclarations(), ...file.getExportDeclarations()]) {
    const s = d.getModuleSpecifierValue()
    if (!s) continue
    const target = d.getModuleSpecifierSourceFile()
    if (!own(target)) {
      if (s.startsWith(".")) throw new Error(`${path}: cannot resolve ${s}`)
      external(s)
      continue
    }
    if (s.startsWith(".") || Node.isExportDeclaration(d) || d.getNamespaceImport()) {
      edits.push([d.getModuleSpecifier()!.getStart(), d.getModuleSpecifier()!.getEnd(), `"${link(target)}"`])
      continue
    }
    // Package entry points do not exist in the consumer project, so import from the defining files.
    const groups = new Map<SourceFile, string[]>()
    for (const n of d.getNamedImports()) {
      const o = origin(target, n.getName())
      groups.set(o, [...(groups.get(o) ?? []), n.getText()])
    }
    edits.push([
      d.getStart(),
      d.getEnd(),
      [...groups]
        .map(([f, list]) => `import ${d.isTypeOnly() ? "type " : ""}{ ${list.join(", ")} } from "${link(f)}"`)
        .join("\n"),
    ])
  }
  for (const m of file.getFullText().matchAll(/import\("([^"]+)"\)/g)) {
    const s = m[1]!
    const entry = s.startsWith("@kaiwen-ui/") ? entryOf(s) : undefined
    if (!s.startsWith(".") && !entry) {
      external(s)
      continue
    }
    const target = project.getSourceFileOrThrow(
      (entry ?? resolve(file.getDirectoryPath(), s)).replaceAll("\\", "/"),
    )
    edits.push([m.index + 7, m.index + m[0].length - 1, `"${link(target)}"`])
  }
  let content = file.getFullText()
  for (const [a, b, text] of edits.sort((x, y) => y[0] - x[0]))
    content = content.slice(0, a) + text + content.slice(b)
  const [to, type] = place(path)
  return { file: { path: `registry/default/${to}`, target: `@${to}`, type, content }, registry, npm }
}
const items = new Map<string, Item>()
const add = (item: Item) => {
  if (items.has(item.name)) throw new Error(`Two registry items are named ${item.name}`)
  items.set(item.name, item)
}
const group = Object.groupBy(
  project.getSourceFiles().filter((f) => {
    const p = rel(f.getFilePath())
    // Package entry points and lazy catalogs are only useful inside the packages.
    return !/^packages\/(?:web|desktop|native)\/src\/(?:audio\/|ai\/|templates\/)?index\.ts$|^packages\/templates\/src\/(?:index|blocks\/index|catalog)\.ts$/.test(
      p,
    )
  }),
  (f) => nameOf(rel(f.getFilePath())),
)
const describe = (i: ManifestItem) => ({
  title: i.name,
  description: i.description,
  ...(i.source.id !== "kaiwen" && { docs: `Adapted from ${i.source.url} (${i.source.license}).` }),
  meta: { id: i.id, kind: i.kind, platforms: i.platforms, stability: i.stability },
  categories: [i.category],
})
const styles = (native: boolean) => (native ? "@kaiwen-ui/native-styles" : "@kaiwen-ui/styles")
for (const [name, files] of Object.entries(group)) {
  const parts = files!.map(convert)
  const path = rel(files![0]!.getFilePath())
  const whole = manifest.items.find((i) => registryName(i.id) === name && i.file === path)
  const visual = !/^packages\/(core|tokens)\//.test(path)
  const type = whole && parts[0]!.file.type === "registry:ui" ? "registry:ui" : parts[0]!.file.type
  add({
    name,
    type,
    ...(whole ? describe(whole) : { title: name, description: `Source file ${path}.` }),
    dependencies: [...new Set(parts.flatMap((p) => [...p.npm]))].sort(),
    registryDependencies: [
      ...new Set([...(visual ? [styles(isNative(path))] : []), ...parts.flatMap((p) => [...p.registry])]),
    ].sort(),
    files: parts.map((p) => p.file),
  })
}
// Items that live in a shared file point at it, so every catalog id can be installed by name.
const native = project.getSourceFile("packages/native/src/templates/index.ts")!
for (const i of listItems()) {
  const name = registryName(i.id)
  if (items.has(name) || !i.registry) continue
  if (i.kind !== "template") {
    add({
      name,
      type: "registry:item",
      ...describe(i),
      registryDependencies: [`@kaiwen-ui/${nameOf(i.file)}`],
    })
    continue
  }
  const id = i.id.split("/").at(-1)!
  let body: string
  if (isNative(i.file)) {
    const entry = native
      .getVariableDeclarationOrThrow("screens")
      .getInitializerOrThrow()
      .getDescendants()
      .find(
        (d) =>
          (Node.isPropertyAssignment(d) || Node.isShorthandPropertyAssignment(d)) &&
          d.getName().replace(/["']/g, "") === id,
      )
    const component = Node.isPropertyAssignment(entry) ? entry.getInitializerOrThrow().getText() : undefined
    if (!component) throw new Error(`No screen for ${i.id}`)
    body = `export { ${component} as default } from "${spec(i.file)}"\n`
  } else
    body = `"use client"\n\nimport type { ComponentType } from "react"\nimport { pages } from "${spec(i.file)}"\n\nconst Page = (pages as Record<string, ComponentType>)["${id}"]!\nexport default Page\n`
  add({
    name,
    type: "registry:component",
    ...describe(i),
    registryDependencies: [`@kaiwen-ui/${nameOf(i.file)}`],
    files: [
      {
        path: `registry/default/components/${isNative(i.file) ? "app-screens" : "app-pages"}/${id}.tsx`,
        target: `@components/${isNative(i.file) ? "app-screens" : "app-pages"}/${id}.tsx`,
        type: "registry:component",
        content: body,
      },
    ],
  })
}

// One stylesheet file. The registry's `css` field cannot express nested theme variants, and it would scatter tokens over the project's own CSS.
const css = (paths: string[], imports = "") =>
  `${imports}${paths.map((p) => readFileSync(p, "utf8").replace(/^@(?:import|source) .*\n/gm, "")).join("\n")}`
const sheet = (name: string, title: string, content: string, dependencies: string[]) =>
  add({
    name,
    type: "registry:item",
    title,
    description: "Tokens, Tailwind theme mapping and base rules.",
    dependencies,
    docs: 'Kaiwen styles: add @import "./components/kaiwen/styles.css" after Tailwind in your main stylesheet (adjust the path), and remove the default :root and .dark colors there.',
    files: [
      {
        path: "registry/default/components/kaiwen/styles.css",
        target: "@components/kaiwen/styles.css",
        type: "registry:file",
        content,
      },
    ],
  })
const from = "packages/web/src/styles"
sheet(
  "styles",
  "Kaiwen styles",
  css(
    [`${from}/shadcn.css`, `${from}/tokens.generated.css`, `${from}/base.css`],
    '@import "tw-animate-css";\n',
  ),
  [`tw-animate-css@${versions["tw-animate-css"]}`],
)
sheet(
  "native-styles",
  "Kaiwen native styles",
  css(["packages/native/src/styles/tokens.generated.css", "packages/native/src/styles/index.css"]),
  [],
)

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
let files = 0
for (const item of items.values()) {
  for (const d of (item.registryDependencies as string[] | undefined) ?? [])
    if (!items.has(d.replace("@kaiwen-ui/", ""))) throw new Error(`${item.name} depends on missing ${d}`)
  for (const f of (item.files as { path: string; content: string }[] | undefined) ?? []) {
    f.content = await format(f.content, {
      filepath: f.path,
      semi: false,
      printWidth: 110,
      trailingComma: "es5",
    })
    files++
  }
  const full = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    author: "Kaiwen Technologies",
    ...item,
  }
  registryItemSchema.parse(full)
  writeFileSync(`${out}/${item.name}.json`, JSON.stringify(full))
}
const index = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "kaiwen",
  homepage: home,
  items: [...items.values()].map((i) => ({
    ...i,
    files: (i.files as { path: string; target: string; type: string }[] | undefined)?.map(
      ({ path, target, type }) => ({ path, target, type }),
    ),
  })),
}
registrySchema.parse(index)
writeFileSync(`${out}/registry.json`, JSON.stringify(index))
console.log(`${items.size} registry items, ${files} files. Namespace: "@kaiwen-ui": "${registryUrl}"`)
