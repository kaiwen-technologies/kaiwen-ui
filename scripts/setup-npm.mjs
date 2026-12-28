// Once per new package, on the computer of an npm owner: publishes the first version and lets the Release
// workflow publish the next ones. npm accepts a trusted publisher only for a package that exists.
// Run `pnpm pack:all` and `npm login` first. A second run continues where the first one stopped.
import { spawnSync } from "node:child_process"
import { existsSync, mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { packages, published } from "./packages.mjs"

// `npm trust` needs npm 11, which Node 22 does not bring. It goes into a temporary folder.
const tool = mkdtempSync(join(tmpdir(), "kaiwen-npm-"))
if (
  spawnSync(`npm install npm@11 --prefix "${tool}" --no-audit --no-fund`, { shell: true, stdio: "inherit" })
    .status
)
  throw new Error("npm 11 could not be installed")
const cli = join(tool, "node_modules/npm/bin/npm-cli.js")
const npm = (...args) => {
  console.log(`\nnpm ${args.join(" ")}`)
  return spawnSync(process.execPath, [cli, ...args], { stdio: "inherit" }).status === 0
}
if (!npm("whoami")) throw new Error("Sign in first: npm login")

const failed = []
for (const { name, version } of packages) {
  const file = `.packs/${name.replace("@", "").replace("/", "-")}-${version}.tgz`
  if (!(await published(name)).length) {
    if (!existsSync(file)) throw new Error(`${file} is missing. Run pnpm pack:all`)
    if (!npm("publish", `./${file}`, "--access", "public")) {
      failed.push(`publish ${name}`)
      continue
    }
  }
  const trusted = npm(
    ...["trust", "github", name, "--repo", "kaiwen-technologies/kaiwen-ui"],
    ...["--file", "release.yml", "--env", "npm", "--allow-publish", "--yes"],
  )
  if (!trusted) failed.push(`trust ${name}`)
}
console.log(
  failed.length ? `\nNot done: ${failed.join(", ")}` : "\nEvery package is published and connected.",
)
process.exitCode = failed.length ? 1 : 0
