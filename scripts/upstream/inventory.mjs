// Records what exists upstream and how each item is handled here.
// Usage: node scripts/upstream/inventory.mjs <folder with shadcn/, elevenlabs/ and rnr/ checkouts> [--check]
// --check compares the checkouts with the recorded inventory and writes a report instead of updating it.
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { sources } from "./sources.mjs"

const [folder, ...flags] = process.argv.slice(2)
if (!folder) throw new Error("Pass the folder that contains the upstream checkouts.")
const target = "packages/manifest/src/generated/upstream.json"
const root = { shadcn: "shadcn", elevenlabs: "elevenlabs", rnr: "rnr" }
const blob = (text) =>
  createHash("sha1")
    .update(`blob ${Buffer.byteLength(text)}\0`)
    .update(text)
    .digest("hex")
const read = (path) => readFileSync(path, "utf8").replaceAll("\r\n", "\n")
const deps = (text) =>
  [
    ...new Set(
      [...text.matchAll(/from\s+["']([^"'./][^"']*)["']/g)].map((m) =>
        m[1].startsWith("@") ? m[1].split("/").slice(0, 2).join("/") : m[1].split("/")[0],
      ),
    ),
  ]
    .filter((d) => !["react", "@/registry", "@/lib", "@/components", "@/hooks"].includes(d))
    .sort()
const files = (dir) => readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !f.startsWith("_"))

/** Decisions that cannot be derived from file names. */
const decisions = JSON.parse(read("scripts/upstream/decisions.json"))
const items = []
const add = (source, kind, name, path, text) => {
  const decided = decisions[`${source}/${name}`] ?? decisions[`${source}/${kind}s/*`]
  const local =
    source === "rnr"
      ? `packages/native/src/ui/${name}.tsx`
      : existsSync(`packages/web/src/ui/${name}.tsx`)
        ? `packages/web/src/ui/${name}.tsx`
        : `packages/web/src/audio/${name}.tsx`
  const id = source === "rnr" ? `native/${name}` : name
  items.push({
    name,
    source,
    kind,
    path,
    hash: blob(text),
    dependencies: deps(text),
    ...(decided ??
      (existsSync(local) ? { status: "adapted", local: [id] } : { status: "missing", local: [] })),
  })
}
const scan = (source, kind, dir) => {
  for (const f of files(join(folder, root[source], dir)))
    add(source, kind, f.replace(/\.tsx?$/, ""), `${dir}/${f}`, read(join(folder, root[source], dir, f)))
}
const scanBlocks = (source, dir) => {
  const base = join(folder, root[source], dir)
  if (!existsSync(base)) return
  for (const name of readdirSync(base).filter((n) => !n.startsWith("_") && n !== "index.ts")) {
    const path = join(base, name)
    const all = statSync(path).isDirectory()
      ? readdirSync(path, { recursive: true })
          .map(String)
          .filter((f) => /\.tsx?$/.test(f))
          .sort()
          .map((f) => read(join(path, f)))
          .join("\n")
      : read(path)
    add(source, "block", name.replace(/\.tsx$/, ""), `${dir}/${name}`, all)
  }
}
scan("shadcn", "component", sources.shadcn.ui)
add(
  "shadcn",
  "component",
  "form",
  "apps/v4/registry/new-york-v4/ui/form.tsx",
  read(join(folder, "shadcn/apps/v4/registry/new-york-v4/ui/form.tsx")),
)
scanBlocks("shadcn", "apps/v4/registry/new-york-v4/blocks")
// ElevenLabs re-exports shadcn components; only items missing from shadcn are its own.
const shared = new Set(items.map((i) => i.name))
for (const f of files(join(folder, "elevenlabs", sources.elevenlabs.ui))) {
  const name = f.replace(/\.tsx?$/, "")
  if (!shared.has(name) || name === "message")
    add(
      "elevenlabs",
      "component",
      name,
      `${sources.elevenlabs.ui}/${f}`,
      read(join(folder, "elevenlabs", sources.elevenlabs.ui, f)),
    )
}
scan("elevenlabs", "hook", "apps/www/registry/elevenlabs-ui/hooks")
scanBlocks("elevenlabs", "apps/www/registry/elevenlabs-ui/blocks")
scan("rnr", "component", sources.rnr.ui)
scanBlocks("rnr", "packages/registry/src/blocks")

const git = (source, ...args) =>
  execFileSync("git", ["-C", join(folder, root[source]), ...args], { encoding: "utf8" }).trim()
const licenseOf = (source) => {
  const f = readdirSync(join(folder, root[source])).find((n) => /^licen[sc]e/i.test(n))
  return f ? read(join(folder, root[source], f)) : ""
}
const now = {
  sources: Object.fromEntries(
    Object.entries(sources).map(([id, s]) => {
      const text = licenseOf(id)
      return [
        id,
        {
          repo: s.repo,
          revision: git(id, "rev-parse", "HEAD"),
          date: git(id, "log", "-1", "--format=%cs"),
          license: /MIT License|Permission is hereby granted, free of charge/.test(text) ? "MIT" : "UNKNOWN",
          licenseHash: blob(text),
        },
      ]
    }),
  ),
  items: items.sort(
    (a, b) =>
      a.source.localeCompare(b.source) || a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name),
  ),
}
function coverage({ sources: from, items }) {
  const statuses = ["adapted", "reimplemented", "merged", "covered", "excluded", "missing"]
  const rows = Object.keys(from)
    .flatMap((s) =>
      ["component", "block", "hook"].map((kind) => {
        const own = items.filter((i) => i.source === s && i.kind === kind)
        return own.length
          ? `| ${s} | ${kind} | ${own.length} | ${statuses.map((x) => own.filter((i) => i.status === x).length || "").join(" | ")} |`
          : ""
      }),
    )
    .filter(Boolean)
  return `# Upstream coverage

Written by \`scripts/upstream/inventory.mjs\`. Do not edit.

${Object.entries(from)
  .map(
    ([id, s]) =>
      `- **${id}**: [${s.repo}](https://github.com/${s.repo}/tree/${s.revision}) at \`${s.revision.slice(0, 10)}\` (${s.date}), ${s.license}`,
  )
  .join("\n")}

| Source | Kind | Found | ${statuses.join(" | ")} |
| --- | --- | --- | ${statuses.map(() => "---").join(" | ")} |
${rows.join("\n")}

"Adapted" keeps the upstream structure with Kaiwen tokens. "Reimplemented" has the same purpose with new code. "Merged" and "covered" point to the local item that does the job. ElevenLabs items that are plain shadcn components are counted once, under shadcn.

| Item | Status | Here | Note |
| --- | --- | --- | --- |
${items.map((i) => `| ${i.source}/${i.kind}/${i.name} | ${i.status} | ${i.local.join(", ")} | ${i.note ?? ""} |`).join("\n")}
`
}
if (!flags.includes("--check")) {
  const missing = items.filter((i) => i.status === "missing")
  if (missing.length)
    console.warn(`No local handling recorded for: ${missing.map((i) => `${i.source}/${i.name}`).join(", ")}`)
  writeFileSync(target, JSON.stringify(now, null, 2) + "\n")
  writeFileSync("docs/upstream/coverage.md", coverage(now))
  console.log(`${items.length} upstream items recorded, ${missing.length} without a decision.`)
  process.exit(missing.length ? 1 : 0)
}
const old = JSON.parse(read(target))
const key = (i) => `${i.source}/${i.kind}/${i.name}`
const before = new Map(old.items.map((i) => [key(i), i])),
  after = new Map(now.items.map((i) => [key(i), i]))
const list = (rows) => (rows.length ? rows.join("\n") : "None.")
const added = now.items.filter((i) => !before.has(key(i))),
  removed = old.items.filter((i) => !after.has(key(i)))
const changed = now.items.filter((i) => before.has(key(i)) && before.get(key(i)).hash !== i.hash)
const depsChanged = changed.filter((i) => before.get(key(i)).dependencies.join() !== i.dependencies.join())
const licenses = Object.keys(sources).filter((s) => old.sources[s].licenseHash !== now.sources[s].licenseHash)
const names = new Map()
for (const i of now.items.filter((i) => i.kind === "component"))
  names.set(i.name, [...(names.get(i.name) ?? []), i.source])
const link = (i) =>
  `- [\`${key(i)}\`](https://github.com/${sources[i.source].repo}/compare/${old.sources[i.source].revision}...${now.sources[i.source].revision}) → ${i.local?.join(", ") || "no local item"}`
const report = `# Upstream report

Compared with the recorded inventory. Local files are never changed by this script.

${Object.keys(sources)
  .map(
    (s) =>
      `- **${s}**: \`${old.sources[s].revision.slice(0, 10)}\` → \`${now.sources[s].revision.slice(0, 10)}\` (${now.sources[s].date})`,
  )
  .join("\n")}

## New upstream (${added.length})
${list(added.map((i) => `- \`${key(i)}\``))}

## Changed upstream (${changed.length})
${list(changed.map(link))}

## Removed upstream (${removed.length})
${list(removed.map((i) => `- \`${key(i)}\` (local: ${i.local.join(", ") || "none"})`))}

## Missing local handling
${list(now.items.filter((i) => i.status === "missing").map((i) => `- \`${key(i)}\``))}

## Same name in web sources and mobile
${list([...names].filter(([, s]) => s.length > 1).map(([n, s]) => `- \`${n}\`: ${s.join(", ")}`))}

## Dependency changes
${list(depsChanged.map((i) => `- \`${key(i)}\`: ${before.get(key(i)).dependencies.join(", ") || "none"} → ${i.dependencies.join(", ") || "none"}`))}

## License changes
${list(licenses.map((s) => `- **${s}**: license text changed, now detected as ${now.sources[s].license}. Review before importing anything.`))}
`
writeFileSync("upstream-report.md", report)
console.log(report)
process.exit(licenses.length ? 2 : 0)
