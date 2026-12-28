// Installs the packed CLI into an empty folder, creates starters with it and builds them like a consumer would.
// node scripts/test-starters.mjs [platform[:starter] ...] [--keep]
import { exec } from "node:child_process"
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"))
const targets = args.length
  ? args
  : ["web:workspace", "tauri:minimal", "electron:ai-chat", "expo:mobile-productivity"]
const keep = process.argv.includes("--keep")
const packs = resolve(".packs")
const root = mkdtempSync(join(process.env.STARTER_DIR ?? tmpdir(), "kaiwen-starters-"))
const sh = (command, cwd) =>
  new Promise((ok, fail) =>
    exec(
      command,
      {
        cwd,
        maxBuffer: 1e8,
        env: {
          ...process.env,
          CI: "1",
          ELECTRON_SKIP_BINARY_DOWNLOAD: process.env.ELECTRON_SKIP_BINARY_DOWNLOAD ?? "1",
        },
      },
      (error, out, err) => (error ? fail(new Error(`${command}\n${(out + err).slice(-4000)}`)) : ok(out)),
    ),
  )
const spec = (f) => `file:${join(packs, f).replaceAll("\\", "/")}`
const local = Object.fromEntries(
  readdirSync(packs).map((f) => [
    f.replace(/-\d+\.\d+\.\d+.*$/, "").replace(/^kaiwen-/, "@kaiwen/"),
    spec(f),
  ]),
)

const tool = join(root, "tool")
mkdirSync(tool)
writeFileSync(
  join(tool, "package.json"),
  JSON.stringify({
    private: true,
    dependencies: { "@kaiwen/ui-cli": local["@kaiwen/ui-cli"], "@kaiwen/ui-mcp": local["@kaiwen/ui-mcp"] },
  }),
)
writeFileSync(
  join(tool, "pnpm-workspace.yaml"),
  `overrides:\n${Object.entries(local)
    .map(([n, v]) => `  "${n}": "${v}"\n`)
    .join("")}`,
)
await sh("pnpm install", tool)
const kaiwen = `node "${join(tool, "node_modules/@kaiwen/ui-cli/dist/index.js")}"`
console.log(`CLI ${(await sh(`${kaiwen} --version`, tool)).trim()} works from its package`)

let failed = 0
await Promise.all(
  targets.map(async (target) => {
    const [platform, starter = "minimal"] = target.split(":")
    const name = `${platform}-${starter}`
    const dir = join(root, name)
    try {
      await sh(
        `${kaiwen} create ${name} --platform ${platform} --starter ${starter} --pm pnpm --packages "${packs}"${platform === "expo" ? "" : " --semantic"}`,
        root,
      )
      await sh("pnpm install", dir)
      const checks = await Promise.allSettled([
        sh("pnpm typecheck", dir),
        sh("pnpm lint", dir),
        sh(`${kaiwen} doctor`, dir),
        sh(
          platform === "expo" ? "pnpm expo export --platform web --platform android" : "pnpm vite build",
          dir,
        ),
      ])
      const problems = checks.flatMap((c) => (c.status === "rejected" ? [c.reason.message] : []))
      if (problems.length) throw new Error(problems.join("\n\n"))
      console.log(`ok     ${target}: install, types, lint, doctor, build`)
    } catch (error) {
      failed++
      console.error(`failed ${target}\n${error.message}\n`)
    }
  }),
)
if (keep) console.log(root)
else rmSync(root, { recursive: true, force: true, maxRetries: 5 })
process.exitCode = failed ? 1 : 0
