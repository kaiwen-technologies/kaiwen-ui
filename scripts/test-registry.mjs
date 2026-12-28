// Serves the generated registry locally and installs items into empty projects with the official shadcn CLI.
import { exec } from "node:child_process"
import { createServer } from "node:http"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"

const keep = process.argv.includes("--keep")
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"))
const root = mkdtempSync(join(process.env.STARTER_DIR ?? tmpdir(), "kaiwen-registry-"))
const server = createServer((req, res) => {
  try {
    res.setHeader("content-type", "application/json")
    res.end(readFileSync(join("registry", decodeURIComponent(req.url.slice(1)).replace(/[^\w.-]/g, ""))))
  } catch {
    res.statusCode = 404
    res.end("{}")
  }
})
await new Promise((ok) => server.listen(0, "127.0.0.1", ok))
const url = `http://127.0.0.1:${server.address().port}/{name}.json`
const sh = (command, cwd) =>
  new Promise((ok, fail) =>
    exec(command, { cwd, maxBuffer: 1e8, env: { ...process.env, CI: "1" } }, (error, out, err) =>
      error ? fail(new Error(`${command}\n${(out + err).slice(-5000)}`)) : ok(out + err),
    ),
  )
const shadcn = `node "${resolve("node_modules/shadcn/dist/index.js")}"`
const templates = JSON.parse(
  readFileSync("packages/manifest/src/generated/manifest.json", "utf8"),
).items.filter((i) => i.kind === "template")
// One page per family covers every page file, the blocks, layouts, desktop, audio and AI components.
const pages = [...new Map(templates.filter((t) => t.family).map((t) => [t.family, t.registry])).values()]
const screens = templates.filter((t) => t.id.startsWith("native/")).map((t) => t.registry)
const alias = { paths: { "@/*": ["./src/*"] } }
const components = (css) => ({
  $schema: "https://ui.shadcn.com/schema.json",
  style: "new-york",
  rsc: false,
  tsx: true,
  tailwind: { config: "", css, baseColor: "neutral", cssVariables: true },
  iconLibrary: "lucide",
  aliases: {
    components: "@/components",
    utils: "@/lib/utils",
    ui: "@/components/ui",
    lib: "@/lib",
    hooks: "@/hooks",
  },
  registries: { "@kaiwen-ui": url },
})
const compiler = {
  target: "ES2022",
  lib: ["ES2023", "DOM", "DOM.Iterable"],
  module: "ESNext",
  moduleResolution: "bundler",
  jsx: "react-jsx",
  strict: true,
  skipLibCheck: true,
  noEmit: true,
  ...alias,
}
const web = (items, app) => ({
  items,
  files: {
    "package.json": {
      private: true,
      type: "module",
      dependencies: { react: "^19.3.0", "react-dom": "^19.3.0" },
      devDependencies: {
        "@tailwindcss/vite": "^4.3.5",
        "@types/react": "^19.3.0",
        "@types/react-dom": "^19.3.0",
        "@vitejs/plugin-react": "^6.4.0",
        tailwindcss: "^4.3.5",
        typescript: "^6.0.3",
        vite: "^8.0.0",
      },
    },
    "tsconfig.json": { compilerOptions: compiler, include: ["src"] },
    "components.json": components("src/index.css"),
    "vite.config.ts":
      'import tailwindcss from "@tailwindcss/vite"\nimport react from "@vitejs/plugin-react"\nimport { defineConfig } from "vite"\n\nexport default defineConfig({ plugins: [react(), tailwindcss()], resolve: { alias: { "@": new URL("./src", import.meta.url).pathname.replace(/^\\/([A-Z]:)/, "$1") } } })\n',
    "index.html":
      '<!doctype html><html lang="en"><head><title>Test</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
    "src/index.css": '@import "tailwindcss";\n@import "./components/kaiwen/styles.css";\n',
    "src/css.d.ts": 'declare module "*.css"\n',
    "src/main.tsx": app,
  },
  build: "pnpm vite build",
})
const mount = (imports, body) =>
  `import { createRoot } from "react-dom/client"\nimport "./index.css"\n${imports}\n\ncreateRoot(document.getElementById("root")!).render(${body})\n`
const cases = {
  single: web(
    ["button", "audio-recorder", "workspace-shell"],
    mount('import { Button } from "@/components/ui/button"', "<Button>Save</Button>"),
  ),
  pages: web(
    pages,
    mount(
      pages.map((p, i) => `import P${i} from "@/components/app-pages/${p.replace(/^page-/, "")}"`).join("\n"),
      `[${pages.map((_, i) => `<P${i} key={${i}} />`).join(", ")}]`,
    ),
  ),
  mobile: {
    items: screens,
    files: {
      "package.json": {
        private: true,
        dependencies: {
          expo: "~58.1.5",
          react: "19.3.0",
          "react-native": "0.88.2",
          uniwind: "^1.14.1",
          tailwindcss: "^4.3.5",
        },
        devDependencies: { "@types/react": "~19.3.0", typescript: "^6.0.3" },
      },
      "tsconfig.json": {
        extends: "expo/tsconfig.base",
        compilerOptions: { strict: true, types: ["react-native", "uniwind/types"], ...alias },
        include: ["src"],
      },
      "components.json": components("src/global.css"),
      "src/global.css": '@import "tailwindcss";\n@import "uniwind";\n',
    },
  },
}
let failed = 0
const text = (v) => (typeof v === "string" ? v : `${JSON.stringify(v, null, 2)}\n`)
await Promise.all(
  Object.entries(cases)
    .filter(([n]) => !only.length || only.includes(n))
    .map(async ([name, c]) => {
      const dir = join(root, name)
      try {
        for (const [f, v] of Object.entries(c.files)) {
          mkdirSync(dirname(join(dir, f)), { recursive: true })
          writeFileSync(join(dir, f), text(v))
        }
        // Marks the folder as its own project, so nothing is added to a parent workspace.
        writeFileSync(join(dir, "pnpm-workspace.yaml"), `packages: []\nstrictDepBuilds: false\n`)
        await sh("pnpm install", dir)
        await sh(`${shadcn} add ${c.items.map((i) => `@kaiwen-ui/${i}`).join(" ")} --yes --overwrite`, dir)
        const checks = await Promise.allSettled([sh("pnpm tsc", dir), ...(c.build ? [sh(c.build, dir)] : [])])
        const problems = checks.flatMap((r) => (r.status === "rejected" ? [r.reason.message] : []))
        if (problems.length) throw new Error(problems.join("\n\n"))
        console.log(`ok     ${name}: ${c.items.length} items installed, types${c.build ? ", build" : ""}`)
      } catch (error) {
        failed++
        console.error(`failed ${name}\n${error.message}\n`)
      }
    }),
)
server.close()
if (keep) console.log(root)
else rmSync(root, { recursive: true, force: true, maxRetries: 5 })
process.exitCode = failed ? 1 : 0
