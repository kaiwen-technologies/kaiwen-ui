// Measures what one import costs: raw, minified and gzip size per component and per entry point, without React itself.
// Usage: pnpm bundle [--check]. --check compares with the saved report and fails when an entry grows by more than 10% and 2 kB.
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { gzipSync } from "node:zlib"
import { build } from "esbuild"

const file = "apps/docs/src/generated/bundle.json"
const external = ["react", "react-dom", "react/jsx-runtime", "react-dom/client", "react/jsx-dev-runtime"]
const { items } = JSON.parse(readFileSync("packages/manifest/src/generated/manifest.json", "utf8"))
const web = items.filter(
  (i) =>
    i.platforms.includes("web") &&
    !i.id.startsWith("native/") &&
    i.kind !== "template" &&
    i.kind !== "starter" &&
    i.exports.length,
)
const entries = [...new Set(web.map((i) => i.import))].sort()
const jobs = [
  ...entries.map((name) => ({ kind: "entry", id: name, contents: `export * from "${name}"` })),
  ...web.map((i) => ({
    kind: i.kind,
    id: i.id,
    entry: i.import,
    contents: `export { ${i.exports.join(", ")} } from "${i.import}"`,
  })),
]
const shared = {
  bundle: true,
  write: false,
  format: "esm",
  external,
  platform: "browser",
  target: "es2022",
  logLevel: "error",
  define: { "process.env.NODE_ENV": '"production"' },
}
// Lucide has a file per icon. Joined into one file first, it does not have to be linked again for every import.
// The replacements let unused icons be dropped, as they are with separate files. Nothing here uses the `icons` object they also fill.
const lucide = (
  await build({ ...shared, stdin: { contents: 'export * from "lucide-react"', resolveDir: "packages/web" } })
).outputFiles[0].text
  .replace(/(= )(createLucideIcon\()/g, "$1/* @__PURE__ */ $2")
  .replace(/^__iconData\d*\.node;$/gm, "")
  .replace(/^__export\(/gm, "/* @__PURE__ */ __export(")
/** Every import is its own entry point without code splitting: each output is complete, and files are parsed only once. */
async function measure(jobs, minify) {
  const { outputFiles } = await build({
    entryPoints: jobs.map((_, n) => ({ in: `job:${n}`, out: `job-${n}` })),
    plugins: [
      {
        name: "jobs",
        setup(b) {
          b.onResolve({ filter: /^job:/ }, (a) => ({ path: a.path.slice(4), namespace: "job" }))
          b.onLoad({ filter: /.*/, namespace: "job" }, (a) => ({
            contents: jobs[Number(a.path)].contents,
            resolveDir: "packages/examples",
            loader: "js",
          }))
          b.onResolve({ filter: /^lucide-react$/ }, () => ({
            path: "lucide",
            namespace: "lucide",
            sideEffects: false,
          }))
          b.onLoad({ filter: /.*/, namespace: "lucide" }, () => ({
            contents: lucide,
            resolveDir: "packages/web",
            loader: "js",
          }))
          // Code behind import() loads later and does not count.
          b.onResolve({ filter: /.*/ }, (a) =>
            a.kind === "dynamic-import" ? { path: a.path, external: true } : undefined,
          )
        },
      },
    ],
    ...shared,
    absWorkingDir: process.cwd(),
    outdir: "out",
    conditions: ["source"],
    jsx: "automatic",
    minify,
    legalComments: minify ? "none" : "inline",
  })
  const byName = new Map(outputFiles.map((f) => [f.path.split(/[\\/]/).at(-1), f.contents]))
  return jobs.map((_, n) => byName.get(`job-${n}.js`))
}
const results = []
for (let at = 0; at < jobs.length; at += 40) {
  const batch = jobs.slice(at, at + 40)
  const raw = await measure(batch, false)
  const min = await measure(batch, true)
  batch.forEach(({ contents: _, ...rest }, n) =>
    results.push({ ...rest, raw: raw[n].length, min: min[n].length, gzip: gzipSync(min[n]).length }),
  )
}
results.sort(
  (a, b) => (a.kind === "entry" ? 0 : 1) - (b.kind === "entry" ? 0 : 1) || a.id.localeCompare(b.id),
)
const kb = (n) => `${(n / 1024).toFixed(1)} kB`
if (process.argv.includes("--check") && existsSync(file)) {
  const before = new Map(JSON.parse(readFileSync(file, "utf8")).results.map((r) => [r.kind + r.id, r]))
  const grown = results.filter((r) => {
    const b = before.get(r.kind + r.id)
    return b && r.gzip > b.gzip * 1.1 && r.gzip - b.gzip > 2048
  })
  for (const r of grown) console.error(`${r.id}: ${kb(before.get(r.kind + r.id).gzip)} -> ${kb(r.gzip)} gzip`)
  console.log(`${results.length} imports measured, ${grown.length} grew past the limit`)
  process.exit(grown.length ? 1 : 0)
}
writeFileSync(
  file,
  JSON.stringify(
    { note: "Sizes without React and React DOM. Code behind import() is not included.", results },
    null,
    1,
  ) + "\n",
)
console.log(`${results.length} imports measured`)
for (const r of results.filter((r) => r.kind === "entry"))
  console.log(r.id.padEnd(28), kb(r.min).padStart(10), "min", kb(r.gzip).padStart(10), "gzip")
