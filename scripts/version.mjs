// Gives every package the version of the next release: `node scripts/version.mjs patch`.
// A version that npm does not have completely is kept, so the first release and a retry need no new number.
import { readFileSync, writeFileSync } from "node:fs"
import { packages, published } from "./packages.mjs"

const step = ["major", "minor", "patch"].indexOf(process.argv[2])
if (step < 0) throw new Error("Usage: node scripts/version.mjs <patch|minor|major>")

const parts = (v) => v.split(".").map(Number)
const compare = (a, b) => parts(a).reduce((r, n, i) => r || n - parts(b)[i], 0)
const onNpm = await Promise.all(packages.map((p) => published(p.name)))
let version = [...packages.map((p) => p.version), ...onNpm.flat().filter((v) => /^\d+\.\d+\.\d+$/.test(v))]
  .filter((v) => v !== "0.0.0")
  .sort(compare)
  .at(-1)
if (onNpm.every((versions) => versions.includes(version)))
  version = parts(version)
    .map((n, i) => (i < step ? n : i === step ? n + 1 : 0))
    .join(".")

for (const { path } of packages) {
  const text = readFileSync(path, "utf8")
  writeFileSync(path, text.replace(/("version": ")[^"]+/, `$1${version}`))
}
console.log(version)
