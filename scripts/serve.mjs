// Static file server for built apps. Usage: node scripts/serve.mjs <folder> <port>
import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize, resolve, sep } from "node:path"

const [folder = "dist", port = "4100"] = process.argv.slice(2)
const root = resolve(folder)
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
}
createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://localhost").pathname))
  let file = join(root, path)
  if (file !== root && !file.startsWith(root + sep)) return res.writeHead(403).end()
  if (file !== root && existsSync(`${file}.html`)) file = `${file}.html`
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html")
  if (!existsSync(file)) {
    if (extname(path)) return res.writeHead(404).end()
    file = join(root, "index.html")
  }
  if (!existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" })
  createReadStream(file).pipe(res)
}).listen(Number(port), "127.0.0.1", () => console.log(`Serving ${folder} on http://localhost:${port}`))
