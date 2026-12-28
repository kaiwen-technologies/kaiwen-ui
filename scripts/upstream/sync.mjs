// Downloads the current upstream sources to a temporary folder and reports differences. Changes nothing in packages/.
// Usage: pnpm upstream:check
import { execFileSync, spawnSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { sources } from "./sources.mjs"

const folder = mkdtempSync(join(tmpdir(), "kaiwen-upstream-"))
try {
  for (const [id, s] of Object.entries(sources))
    execFileSync(
      "git",
      ["clone", "--quiet", "--depth", "1", `https://github.com/${s.repo}.git`, join(folder, id)],
      { stdio: "inherit" },
    )
  process.exitCode =
    spawnSync(process.execPath, ["scripts/upstream/inventory.mjs", folder, "--check"], { stdio: "inherit" })
      .status ?? 1
} finally {
  rmSync(folder, { recursive: true, force: true })
}
