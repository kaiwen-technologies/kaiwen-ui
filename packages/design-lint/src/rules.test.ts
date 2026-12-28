import { Linter } from "eslint"
import { describe, expect, it } from "vitest"
import { preset, rules, type RuleName } from "./index.ts"

const run = (rule: RuleName, code: string, options?: unknown, fix = false) => {
  const linter = new Linter()
  const config = [
    { ...preset("semantic"), rules: { [`kaiwen/${rule}`]: ["error", ...(options ? [options] : [])] } },
  ] as Linter.Config[]
  if (fix) return linter.verifyAndFix(code, config, { filename: "a.tsx" }).output
  return linter.verify(code, config, { filename: "a.tsx" }).map((m) => m.message)
}
const ui = 'import { Button } from "@kaiwen-ui/web";'
/** rule, code that must pass, code that must be reported */
const cases: [RuleName, string[], string[], unknown?][] = [
  [
    "no-hardcoded-colors",
    [
      '<p className="bg-surface text-muted-foreground" />',
      '<p style={{ color: "var(--foreground)" }} />',
      'const x = "bg-red-500"',
    ],
    [
      '<p className="hover:bg-red-500" />',
      '<p className="text-[#fff]" />',
      '<p style={{ color: "#fff" }} />',
      '<path fill="#123456" />',
      'cn("p-2", on && "text-white")',
      "cn(`bg-blue-600 ${a}`)",
    ],
  ],
  ["no-dark-colors", ['<p className="dark:hidden" />'], ['<p className="dark:bg-muted" />']],
  [
    "spacing-scale",
    ['<p className="p-3 w-[13px] gap-[calc(1rem+2px)]" />'],
    ['<p className="p-[13px]" />', '<p className="gap-[8px]" />', '<p className="-mt-[5px]" />'],
  ],
  [
    "type-scale",
    ['<p className="text-sm font-medium text-[var(--x)]" />'],
    ['<p className="text-[13px]" />', '<p className="text-5xl" />', '<p className="font-bold" />'],
  ],
  [
    "radius-scale",
    ['<p className="rounded-md rounded-full" />'],
    ['<p className="rounded-3xl" />', '<p className="rounded-[7px]" />'],
  ],
  [
    "shadow-tokens",
    ['<p className="shadow-floating shadow-none" />'],
    ['<p className="shadow-lg" />', '<p className="shadow-[0_0_4px_red]" />'],
  ],
  [
    "motion-tokens",
    ['<p className="duration-150 duration-0 transition-colors" />'],
    [
      '<p className="duration-500" />',
      '<p className="duration-[0.7s]" />',
      '<p className="transition-all" />',
    ],
  ],
  [
    "no-decoration",
    ['<p className="bg-muted animate-spin" />'],
    [
      '<p className="bg-gradient-to-r" />',
      '<p className="backdrop-blur-md" />',
      '<p className="animate-bounce" />',
    ],
  ],
  [
    "icon-size",
    ['<XIcon className="size-4" />', "<XIcon size={18} />", '<Icon className="size-7" />'],
    ['<XIcon className="size-7" />', "<XIcon size={22} />"],
  ],
  ["icon-stroke", ["<XIcon strokeWidth={1.6} />"], ["<XIcon strokeWidth={3} />"]],
  [
    "density-height",
    ['<Button className="w-10" />', '<div className="h-9" />'],
    ['<Button className="h-9" />'],
  ],
  [
    "logical-direction",
    ['<p className="ms-2 left-1/2 rtl:ml-2 left-0 right-0" />'],
    [
      '<p className="ml-2" />',
      '<p className="text-left" />',
      '<p className="left-2" />',
      '<p className="md:rounded-l-md" />',
    ],
  ],
  [
    "valid-variant",
    [`${ui}<Button variant="outline" />`, '<Button variant="loud" />', `${ui}<Button variant={v} />`],
    [`${ui}<Button variant="loud" />`, `${ui}<Button size="huge" />`],
  ],
  [
    "no-deprecated",
    ['import { New } from "@kaiwen-ui/web"'],
    ['import { Old } from "@kaiwen-ui/web"'],
    { names: { Old: "New" } },
  ],
  [
    "platform-imports",
    ['import x from "react"', 'import type { T } from "react-native"'],
    ['import x from "react-native"', 'export { a } from "@kaiwen-ui/native"', 'const m = import("electron")'],
  ],
  [
    "public-imports",
    ['import x from "@kaiwen-ui/web/chart"'],
    ['import x from "@kaiwen-ui/web/dist/ui/chart.js"'],
  ],
  ["prefer-components", ["<Button />", '<input type="file" />'], ["<button>a</button>", "<select />"]],
  [
    "icon-button-name",
    [
      '<Button aria-label="Close"><XIcon /></Button>',
      "<Button><XIcon />Close</Button>",
      "<Button>{label}</Button>",
      '<IconButton label="a" />',
      "<Button {...p}><XIcon /></Button>",
      "<Button><Trans /></Button>",
    ],
    ["<Button><XIcon /></Button>", "<IconButton><XIcon /></IconButton>", "<button><svg /></button>"],
  ],
  [
    "form-label",
    [
      '<Input id="a" />',
      '<Input aria-label="a" />',
      "<label>Name<input /></label>",
      '<input type="hidden" />',
      '<input type="file" hidden />',
    ],
    ["<Input />", "<SelectTrigger />"],
  ],
  [
    "dialog-title",
    [
      "<DialogContent><DialogHeader><DialogTitle>a</DialogTitle></DialogHeader></DialogContent>",
      '<SheetContent aria-label="a"><p /></SheetContent>',
      "<SheetContent><SheetBar>a</SheetBar><p>b</p></SheetContent>",
      "<DialogContent>{children}</DialogContent>",
    ],
    ["<DialogContent><p>a</p></DialogContent>"],
  ],
  [
    "no-nested-interactive",
    ['<Button asChild><a href="#">a</a></Button>', "<Button icon={<Button />}>a</Button>"],
    ["<button><a>a</a></button>", "<Button><span><Checkbox /></span></Button>"],
  ],
  [
    "click-keyboard",
    ["<Button onClick={f} />", '<div role="button" tabIndex={0} onClick={f} onKeyDown={g} />'],
    ["<div onClick={f} />"],
  ],
  ["no-positive-tabindex", ["<p tabIndex={-1} />"], ["<p tabIndex={2} />"]],
  [
    "no-hardcoded-strings",
    ['<p>{t("a")}</p>', "<code>pnpm add</code>", "<p>→ 12</p>", '<p className="abc" />', "<p>Kaiwen</p>"],
    ["<p>Save file</p>", '<Input placeholder="Search" />'],
    { ignore: ["^Kaiwen$"] },
  ],
  [
    "message-keys",
    ['t("a")', 't("b", { n: 1 })', "t(key)", 't("b", values)'],
    ['t("zzz")', 't("c")', 't("b")'],
    { messages: { en: { a: "A", b: "{n, plural, one {#} other {#}}", c: "C" }, tr: { a: "A", b: "{n}" } } },
  ],
  [
    "semantic-id",
    [
      '<SemanticRegion id="a.b" /> ',
      '<><SemanticRegion id="a" /><SemanticRegion id="b" /></>',
      'x ? <SemanticRegion id="a" /> : <SemanticRegion id="a" />',
    ],
    ['<SemanticRegion id="a b" />', '<><SemanticRegion id="a" /><Button semanticId="a" /></>'],
  ],
  [
    "semantic-required",
    ['<SemanticPage id="a" title="A" />', "<SemanticPage {...p} />"],
    ['<SemanticPage id="a" />', '<Button semanticAction="save" />'],
  ],
  [
    "semantic-action",
    [
      'useSemanticAction({ id: "a", label: "A", execute() {} })',
      '<Button semanticId="a" semanticAction="save" />',
    ],
    ['useSemanticAction({ id: "a" })', '<Button semanticId="a" semanticAction="remove" />'],
    { actions: ["save"] },
  ],
  [
    "semantic-sensitive",
    ['<SemanticRegion id="a" metadata={{ count: 1 }} />'],
    [
      '<SemanticRegion id="a" metadata={{ user: { password: p } }} />',
      "useSemanticNode({ metadata: { apiKey } })",
    ],
  ],
]
it("covers every rule", () => expect(cases.map((c) => c[0]).sort()).toEqual(Object.keys(rules).sort()))
describe.each(cases)("%s", (rule, good, bad, options) => {
  it.each(good)("allows %s", (code) => expect(run(rule, code, options)).toEqual([]))
  it.each(bad)("reports %s", (code) => expect(run(rule, code, options).length).toBeGreaterThan(0))
})
it("fixes without changing the meaning", () => {
  expect(
    run(
      "logical-direction",
      '<p className="md:ml-2 -mr-1 text-right border-l-2 rounded-tr-md" />',
      undefined,
      true,
    ),
  ).toBe('<p className="md:ms-2 -me-1 text-end border-s-2 rounded-se-md" />')
  expect(run("spacing-scale", '<p className="p-[8px] m-[13px]" />', undefined, true)).toBe(
    '<p className="p-2 m-[13px]" />',
  )
  expect(run("type-scale", '<p className="hover:text-[13px]!" />', undefined, true)).toBe(
    '<p className="hover:text-sm!" />',
  )
})
