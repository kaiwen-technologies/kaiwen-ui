// Imports shadcn/ui (Radix base) components and applies the Kaiwen style, icons, RTL and i18n.
// Usage: node scripts/upstream/import-shadcn.mjs <path-to-shadcn-checkout> [component...] [--force]
// Existing files are never overwritten without --force: local adaptations are canonical after import.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { createStyleMap, transformDirection, transformStyle } from "shadcn/utils"
import { Project, ScriptKind, SyntaxKind } from "ts-morph"
import { sources } from "./sources.mjs"

const [checkout, ...rest] = process.argv.slice(2)
if (!checkout) throw new Error("Pass the path to a shadcn-ui/ui checkout.")
const force = rest.includes("--force")
const only = rest.filter((a) => !a.startsWith("--"))
const styleMap = createStyleMap(readFileSync("packages/web/style/style-kaiwen.css", "utf8"))
const dir = `${checkout}/${sources.shadcn.ui}`

/** Upstream English text → Kaiwen message key. */
const messages = {
  breadcrumb: "breadcrumb.label",
  More: "common.more",
  "Previous slide": "carousel.previous",
  "Next slide": "carousel.next",
  Copy: "common.copy",
  Copied: "common.copied",
  Close: "common.close",
  pagination: "pagination.label",
  "Go to previous page": "pagination.previous",
  "Go to next page": "pagination.next",
  "More pages": "pagination.more",
  Previous: "common.previous",
  Next: "common.next",
  "Toggle Sidebar": "sidebar.toggle",
  Loading: "common.loading",
  Sidebar: "sidebar.title",
  "Displays the mobile sidebar.": "sidebar.description",
  "Command Palette": "command.title",
  "Search for a command to run...": "command.description",
}

function localize(file) {
  const needT = new Set()
  const owner = (node) =>
    node
      .getAncestors()
      .filter((a) => a.isKind(SyntaxKind.FunctionDeclaration))
      .at(-1)
  let msg = false
  for (const text of file.getDescendantsOfKind(SyntaxKind.JsxText).reverse()) {
    const key = messages[text.getText().trim()]
    if (key) {
      text.replaceWithText(`<Msg id="${key}" />`)
      msg = true
    }
  }
  for (const s of file.getDescendantsOfKind(SyntaxKind.StringLiteral).reverse()) {
    const key = messages[s.getLiteralValue()]
    if (!key) continue
    const parent = s.getParent()
    const attr = parent.isKind(SyntaxKind.JsxAttribute)
    if (attr && !["aria-label", "title"].includes(parent.getNameNode().getText())) continue
    const fn = owner(s)
    if (!fn) continue
    if (parent.isKind(SyntaxKind.BindingElement)) continue // parameter defaults are handled by hand
    needT.add(fn.getName())
    s.replaceWithText(attr ? `{t("${key}")}` : `t("${key}")`)
  }
  for (const name of needT) file.getFunctionOrThrow(name).insertStatements(0, "const t = useT()")
  const named = [msg && "Msg", needT.size && "useT"].filter(Boolean)
  if (named.length) file.addImportDeclaration({ moduleSpecifier: "@kaiwen/ui-core", namedImports: named })
}

function icons(file) {
  const used = new Set()
  for (const el of file
    .getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)
    .filter((e) => e.getTagNameNode().getText() === "IconPlaceholder")
    .reverse()) {
    const name = el.getAttribute("lucide").getInitializer().getLiteralValue()
    used.add(name)
    for (const other of ["lucide", "tabler", "hugeicons", "phosphor", "remixicon"])
      el.getAttribute(other)?.remove()
    el.getTagNameNode().replaceWithText(name)
  }
  file.getImportDeclaration((d) => d.getModuleSpecifierValue().includes("icon-placeholder"))?.remove()
  if (used.size)
    file.addImportDeclaration({ moduleSpecifier: "lucide-react", namedImports: [...used].sort() })
}

const report = []
for (const f of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
  const name = f.replace(".tsx", "")
  if (only.length && !only.includes(name)) continue
  const out = `packages/web/src/ui/${f}`
  if (existsSync(out) && !force) {
    report.push(`skip ${name} (exists)`)
    continue
  }
  let code = readFileSync(`${dir}/${f}`, "utf8")
  const file = new Project({ useInMemoryFileSystem: true }).createSourceFile("c.tsx", code, {
    scriptKind: ScriptKind.TSX,
  })
  icons(file)
  localize(file)
  code = await transformStyle(file.getFullText(), { styleMap })
  code = await transformDirection(code, true)
  code = code
    .replaceAll('from "cn"', 'from "../lib/utils.ts"')
    .replace(/from "@\/(?:registry\/bases\/radix|components)\/ui\/([\w-]+)"/g, 'from "./$1.tsx"')
    .replace(/from "@\/registry\/bases\/radix\/hooks\/([\w-]+)"/g, 'from "../hooks/$1.ts"')
    .replace(/\bduration-(200|300)\b/g, "duration-(--k-duration-drawer)")
    .replace(/\bcn-[\w-]+ ?/g, (m) =>
      /^cn-(toast|menu-target|menu-translucent|rtl-flip|font-heading)/.test(m) ? "" : m,
    )
  const left = [...new Set(code.match(/\bcn-[\w-]+/g) ?? [])]
  if (left.length) report.push(`unmapped in ${name}: ${left.join(", ")}`)
  writeFileSync(out, `// Adapted from shadcn/ui (MIT): ${sources.shadcn.docs(name)}\n${code}`)
}
console.log(report.join("\n") || "imported cleanly")
