// Packs every public package into .packs for local installation tests. Nothing is published.
import { execFile } from "node:child_process"
import { mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { resolve } from "node:path"
import { promisify } from "node:util"

const out = resolve(".packs")
rmSync(out, { recursive: true, force: true })
mkdirSync(out)
const dirs = readdirSync("packages").filter(
  (d) => !JSON.parse(readFileSync(`packages/${d}/package.json`, "utf8")).private,
)
const run = promisify(execFile)
await Promise.all(
  dirs.map((d) =>
    run("pnpm", ["pack", "--pack-destination", out], {
      cwd: `packages/${d}`,
      shell: process.platform === "win32",
    }),
  ),
)
console.log(readdirSync(out).join("\n"))
