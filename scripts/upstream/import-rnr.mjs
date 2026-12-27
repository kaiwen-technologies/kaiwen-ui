// One-off importer: React Native Reusables (Uniwind variant) → packages/native/src/ui. Refuses to overwrite.
// usage: node scripts/upstream/import-rnr.mjs <clone> [--force]
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { sources } from "./sources.mjs"

const [clone, flag] = process.argv.slice(2)
if (!clone) throw new Error("Pass the path of a react-native-reusables clone.")
const from = join(clone, sources.rnr.ui)
const to = "packages/native/src/ui"
mkdirSync(to, { recursive: true })

/** Class rewrites: Kaiwen control heights, no resting shadows, theme colors, logical sides. */
const classes = [
  [/\bshadow-(?:none|sm|md) ?(shadow-black\/5)?/g, ""],
  [/\bshadow-lg shadow-black\/5\b/g, "shadow-dialog"],
  [/\bbg-black\/50\b/g, "bg-overlay"],
  [/\btext-white\b/g, "text-destructive-foreground"],
  [/\bdark:bg-destructive\/60\b/g, ""],
  [/\bh-10 (.*?)sm:h-9\b/g, "h-(--k-control) $1"],
  [/\bh-8 py-2 sm:py-1\.5\b/g, "h-(--k-control-sm) py-1"],
  [/\bfocus-visible:ring-\[3px\]/g, "focus-visible:ring-1"],
  [/\bfocus-visible:ring-ring\/50\b/g, "focus-visible:ring-ring"],
  [/\bfont-(?:extrabold|bold)\b/g, "font-semibold"],
  [/\btext-(?:4xl|3xl)\b/g, "text-3xl"],
  [/(?<![\w-])(-?)left-/g, "$1start-"],
  [/(?<![\w-])(-?)right-/g, "$1end-"],
  [/(?<![\w-])pl-/g, "ps-"],
  [/(?<![\w-])pr-/g, "pe-"],
  [/(?<![\w-])ml-/g, "ms-"],
  [/(?<![\w-])mr-/g, "me-"],
  [/(?<![\w-])border-l(-|\b)/g, "border-s$1"],
  [/\bsm:text-left\b/g, "sm:text-start"],
  [/\bsm:pl-/g, "sm:ps-"],
]
const strings = /(['"`])((?:(?!\1)[^\n\\])*)\1/g
const report = []
for (const file of readdirSync(from).filter((f) => f.endsWith(".tsx"))) {
  const target = join(to, file)
  if (existsSync(target) && flag !== "--force") {
    report.push(`kept ${file}`)
    continue
  }
  let s = readFileSync(join(from, file), "utf8")
  s = s
    .replace(/'@\/registry\/uniwind\/components\/ui\/([\w-]+)'/g, "'./$1.tsx'")
    .replace(/'@\/registry\/uniwind\/lib\/utils'/g, "'../lib/utils.ts'")
  s = s
    .split("\n")
    .map((line) =>
      /^\s*(import|\} from|\*|\/\/)/.test(line)
        ? line
        : line.replace(strings, (all, q, body) => {
            if (!/[ -]/.test(body) || /[{}<>;]/.test(body)) return all
            const next = classes
              .reduce((v, [a, b]) => v.replace(a, b), body)
              .replace(/ {2,}/g, " ")
              .trim()
            return q + next + q
          }),
    )
    .join("\n")
  if (s.includes(">Close<"))
    s = s
      .replace(">Close<", '><Msg id="common.close" /><')
      .replace(/^/, "import { Msg } from '@kaiwen/ui-core';\n")
  writeFileSync(target, s)
  report.push(`wrote ${file}`)
}
console.log(report.join("\n"))
