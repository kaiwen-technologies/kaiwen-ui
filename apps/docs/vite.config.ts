import {
  copyFileSync,
  cpSync,
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { dirname, extname, join, resolve, sep } from "node:path"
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

type Page = [path: string, title: string, description?: string]
const json = (file: string) =>
  JSON.parse(readFileSync(join(root, "packages/manifest/src/generated", file), "utf8"))
const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;").replaceAll("\n", " ")
/** The pages a search engine or a link preview may ask for. */
function pages(): Page[] {
  const { items } = json("manifest.json") as {
    items: { id: string; name: string; kind: string; description?: string }[]
  }
  const docs = json("docs.json") as { id: string; title: string; description?: string }[]
  const foundations = ["colors", "typography", "icons", "spacing", "density", "motion"]
  const title = (id: string) => id[0]!.toUpperCase() + id.slice(1).replaceAll("-", " ")
  return [
    ["components", "Components"],
    ["templates", "Templates"],
    ["studio", "Theme Studio"],
    ["performance", "Performance Lab"],
    ["api", "API reference"],
    ...foundations.map((id): Page => [`foundations/${id}`, title(id)]),
    ...["design-principles", "architecture", "contributing", "changelog"].map((id): Page => [
      `docs/${id}`,
      title(id),
    ]),
    ...docs.map((d): Page => [`docs/${d.id}`, d.title, d.description]),
    ...items.map((i): Page => [
      i.kind === "template" ? `templates/${i.id.replace("template/", "")}` : `components/${i.id}`,
      i.name,
      i.description,
    ]),
  ]
}
/** Gives each known page a file, so it is answered with status 200, its own title and description. */
function writePages(out: string, index: string) {
  for (const [path, name, description] of pages()) {
    const title = `${escape(name)} - Kaiwen UI`
    const set = (html: string, attribute: string, value: string) =>
      html.replace(new RegExp(`(${attribute}" content=")[^"]*`), (_, start: string) => start + value)
    let html = index.replace("<title>Kaiwen UI</title>", () => `<title>${title}</title>`)
    html = set(html, "og:title", title)
    html = set(html, "og:url", `https://ui.kaiwen.com.tr/${path}`)
    if (description)
      for (const attribute of ['name="description', "og:description"])
        html = set(html, attribute, escape(description))
    // "components" is also a folder, which must not answer for the page.
    const files = path.includes("/") ? [`${path}.html`] : [`${path}.html`, `${path}/index.html`]
    for (const file of files) {
      mkdirSync(dirname(join(out, file)), { recursive: true })
      writeFileSync(join(out, file), html)
    }
  }
}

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
      writePages(out, readFileSync(join(out, "index.html"), "utf8"))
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
          "apps/mobile/dist is missing. Run `pnpm --filter @kaiwen-ui/mobile-playground export:web` first.",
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
