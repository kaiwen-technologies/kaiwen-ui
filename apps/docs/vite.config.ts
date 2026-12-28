import {
  copyFileSync,
  cpSync,
  createReadStream,
  existsSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { extname, join, resolve, sep } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

const root = resolve(import.meta.dirname, "../..")
const mobile = join(root, "apps/mobile/dist")
const registry = join(root, "registry")
const types: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".ttf": "font/ttf",
}

/** Expo writes absolute paths. The site serves the mobile build from a subfolder. */
const relocate = (text: string, prefix: string) =>
  text.replaceAll('"/_expo/', `"${prefix}_expo/`).replaceAll('"/assets/', `"${prefix}assets/`)

/** Serves the mobile web build under `mobile/` and the source registry under `r/`. Both are optional during development. */
function siteAssets(): Plugin {
  let base = "/"
  let out = ""
  return {
    name: "site-assets",
    configResolved(config) {
      base = config.base
      out = resolve(config.root, config.build.outDir)
    },
    configureServer(server) {
      const serve = (prefix: string, folder: string) =>
        server.middlewares.use(base + prefix, (req, res, next) => {
          const file = join(folder, decodeURIComponent(req.url!.split("?")[0]!) || "/")
          const target = existsSync(file) && statSync(file).isDirectory() ? join(file, "index.html") : file
          if (!target.startsWith(folder + sep) || !existsSync(target)) return next()
          res.setHeader("content-type", types[extname(target)] ?? "application/octet-stream")
          if (/\.(html|js)$/.test(target)) res.end(relocate(readFileSync(target, "utf8"), `${base}mobile/`))
          else createReadStream(target).pipe(res)
        })
      serve("mobile", mobile)
      serve("r", registry)
    },
    closeBundle() {
      if (!existsSync(out)) return
      // GitHub Pages answers unknown paths with 404.html, which starts the app on that path.
      copyFileSync(join(out, "index.html"), join(out, "404.html"))
      writeFileSync(join(out, ".nojekyll"), "")
      for (const name of ["llms.txt"])
        if (existsSync(join(root, name))) copyFileSync(join(root, name), join(out, name))
      if (existsSync(registry)) cpSync(registry, join(out, "r"), { recursive: true })
      else this.warn("registry/ is missing. Run `pnpm registry` first.")
      if (existsSync(mobile))
        cpSync(mobile, join(out, "mobile"), {
          recursive: true,
          filter: (from, to) => {
            if (!/\.(html|js)$/.test(from) || statSync(from).isDirectory()) return true
            writeFileSync(to, relocate(readFileSync(from, "utf8"), `${base}mobile/`))
            return false
          },
        })
      else
        this.warn(
          "apps/mobile/dist is missing. Run `pnpm --filter @kaiwen/mobile-playground export:web` first.",
        )
    },
  }
}
export default defineConfig({
  base: process.env.SITE_BASE ?? "/",
  plugins: [react(), tailwindcss(), siteAssets()],
  resolve: {
    conditions: ["source", "module", "browser", "development|production"],
    dedupe: ["react", "react-dom"],
  },
  server: { fs: { allow: [root] } },
  build: { chunkSizeWarningLimit: 1500, target: "es2023" },
})
