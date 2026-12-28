import type { Rule } from "eslint"
import { manifest } from "@kaiwen-ui/manifest"
import { durations, fontSizes, iconSizes, radii, spacing } from "@kaiwen-ui/tokens"
import { attribute, classRule, elements, hasSpread, hasText, literal, tagName, type Node } from "./util.ts"

const palette =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const colorPrefix =
  "bg|text|border|ring|fill|stroke|outline|divide|from|via|to|shadow|accent|caret|decoration|placeholder|border-[tblrse]|border-[xy]|inset-ring"
const paletteClass = new RegExp(`^(?:${colorPrefix})-(?:(?:${palette})-\\d{2,3}|white|black)(?:/.+)?$`)
const arbitraryColor = new RegExp(
  `^(?:${colorPrefix})-\\[(?:color:)?(?:#|rgb|hsl|oklch|oklab|lab|lch|color\\()`,
)
const cssColor = /#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i
const px = (value: string) => {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(value)
  return m ? Number(m[1]) * (m[2] === "rem" ? 16 : 1) : undefined
}

const elementRule = (
  description: string,
  check: (opening: Node, report: (message: string, node?: Node) => void, ctx: Rule.RuleContext) => void,
  schema: Rule.RuleMetaData["schema"] = [],
  type: "problem" | "suggestion" = "problem",
): Rule.RuleModule => ({
  meta: { type, docs: { description }, schema },
  create: (ctx) => ({
    JSXOpeningElement: (node: Node) =>
      check(node, (message, at) => ctx.report({ node: at ?? node, message }), ctx),
  }),
})
const named = (o: Node) =>
  hasSpread(o) || ["aria-label", "aria-labelledby", "title"].some((n) => attribute(o, n))

const spacingRule = classRule(
  "Spacing comes from the 4 px based scale",
  ({ name }) => {
    const m = /^(-?(?:p|m|gap|space)(?:-?[xytblrse]|[xytblrse])?)-\[([^\]]+)\]$/.exec(name)
    const value = m ? px(m[2]!) : undefined
    if (!m || value === undefined) return
    if ((spacing as readonly number[]).includes(value))
      return {
        message: `Use ${m[1]}-${value / 4} instead of an arbitrary value.`,
        fix: `${m[1]}-${value / 4}`,
      }
    return { message: `${m[2]} is not on the spacing scale (${spacing.join(", ")} px).` }
  },
  { fixable: true },
)
const typeRule = classRule(
  "Type sizes come from the scale",
  ({ name }) => {
    const m = /^text-\[([^\]]+)\]$/.exec(name)
    const value = m ? px(m[1]!) : undefined
    if (value !== undefined) {
      const key = Object.entries(fontSizes).find(([, v]) => v === value)?.[0]
      return key
        ? { message: `Use text-${key} instead of an arbitrary size.`, fix: `text-${key}` }
        : { message: `${m![1]} is not on the type scale (${Object.values(fontSizes).join(", ")} px).` }
    }
    if (/^text-[4-9]xl$/.test(name))
      return { message: "Kaiwen interfaces stop at text-3xl. Use weight and space for hierarchy." }
    if (/^font-(?:bold|extrabold|black|thin|extralight)$/.test(name))
      return { message: "Use font-normal, font-medium or font-semibold." }
  },
  { fixable: true },
)
const radiusRule = classRule("Corner radii come from the scale", ({ name }) => {
  if (/^rounded(?:-(?:[trblse]|tl|tr|bl|br|ss|se|es|ee))?-(?:[2-4]xl)$/.test(name))
    return { message: `Radii end at rounded-xl (${radii.xl}px).` }
  if (/^rounded(?:-\w+)?-\[(?!inherit|var\(|calc\()/.test(name))
    return { message: "Use a radius from rounded-xs to rounded-xl." }
})
const shadowRule = classRule("Only two elevations exist", ({ name }) => {
  if (/^shadow-\[(?!var\()/.test(name)) return { message: "Use shadow-floating or shadow-dialog." }
  if (/^shadow-(?:2xs|xs|sm|md|lg|xl|2xl)$/.test(name))
    return {
      message: "Separate surfaces with borders. For floating content use shadow-floating or shadow-dialog.",
    }
})
const motionRule = classRule("Durations come from the motion tokens", ({ name }) => {
  const m = /^(?:duration|delay)-(?:\[([\d.]+)(ms|s)\]|(\d+))$/.exec(name)
  if (m) {
    const ms = m[3] ? Number(m[3]) : Number(m[1]) * (m[2] === "s" ? 1000 : 1)
    if (ms && !Object.values(durations).some((d) => d === ms))
      return {
        message: `${ms} ms is not a motion token. Use duration-(--k-duration-fast), base, panel, drawer or complex.`,
      }
  }
  if (name === "transition-all")
    return { message: "Name the properties that change, such as transition-colors." }
})
const decorationRule = classRule("No decorative effects", ({ name }) => {
  if (/^bg-(?:gradient-to|linear|radial|conic)-/.test(name) || /^(?:from|via|to)-(?!\[|\d)/.test(name))
    return { message: "Kaiwen surfaces are flat. Use a surface token instead of a gradient." }
  if (/^backdrop-blur/.test(name)) return { message: "No glass effects. Use bg-popover." }
  if (/^animate-(?:bounce|ping|wiggle)$/.test(name))
    return { message: "Motion explains a change. Remove the decorative animation." }
})
const colorRule: Rule.RuleModule = {
  meta: { type: "suggestion", docs: { description: "Colors come from theme tokens" }, schema: [] },
  create(ctx) {
    const classes = classRule("", ({ name }) =>
      paletteClass.test(name) || arbitraryColor.test(name)
        ? {
            message: `"${name}" ignores the theme. Use a token such as bg-surface, text-muted-foreground or border-border.`,
          }
        : undefined,
    ).create(ctx)
    const styled = new Set([
      "color",
      "background",
      "backgroundColor",
      "borderColor",
      "fill",
      "stroke",
      "outlineColor",
      "boxShadow",
      "shadowColor",
      "tintColor",
      "placeholderTextColor",
    ])
    const check = (name: string, value: Node) => {
      const text = value?.type === "Literal" ? value.value : undefined
      if (styled.has(name) && typeof text === "string" && cssColor.test(text))
        ctx.report({
          node: value,
          message: "Hard-coded color. Use var(--…) on the web or useTokens() in React Native.",
        })
    }
    return {
      ...classes,
      JSXAttribute(node: Node) {
        if (node.value)
          check(
            node.name.name,
            node.value.type === "JSXExpressionContainer" ? node.value.expression : node.value,
          )
      },
      Property(node: Node) {
        if (node.key.type !== "Identifier") return
        for (let p = node.parent; p; p = p.parent)
          if (p.type === "JSXAttribute") {
            if (/^style$|Style$/.test(p.name.name)) check(node.key.name, node.value)
            return
          }
      },
    }
  },
}
const darkRule = classRule("Tokens switch with the theme on their own", ({ name, variants }) =>
  variants.includes("dark") && new RegExp(`^(?:${colorPrefix})-`).test(name)
    ? { message: "Tokens already change in dark mode. Remove the dark: color." }
    : undefined,
)
const directionRule = classRule(
  "Use logical directions so layouts mirror in right-to-left languages",
  ({ name, variants, siblings }) => {
    if (variants.some((v) => v === "rtl" || v === "ltr" || v.startsWith("data-[side"))) return
    const m =
      /^(-?)(ml|mr|pl|pr|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|scroll-ml|scroll-mr|scroll-pl|scroll-pr)(?=-|$)(.*)$/.exec(
        name,
      )
    if (m) {
      const to = m[2]!
        .replace(/^(scroll-)?([mp])l$/, "$1$2s")
        .replace(/^(scroll-)?([mp])r$/, "$1$2e")
        .replace("border-l", "border-s")
        .replace("border-r", "border-e")
        .replace(/^rounded-l$/, "rounded-s")
        .replace(/^rounded-r$/, "rounded-e")
        .replace("rounded-tl", "rounded-ss")
        .replace("rounded-tr", "rounded-se")
        .replace("rounded-bl", "rounded-es")
        .replace("rounded-br", "rounded-ee")
      return {
        message: `Use ${m[1]}${to}${m[3]} so the layout mirrors in right-to-left languages.`,
        fix: `${m[1]}${to}${m[3]}`,
      }
    }
    if (name === "text-left") return { message: "Use text-start.", fix: "text-start" }
    if (name === "text-right") return { message: "Use text-end.", fix: "text-end" }
    // Centering with left-1/2 and stretching with left-0 right-0 look the same in both directions.
    const side = /^-?(left|right)-(.+)$/.exec(name)
    if (
      side &&
      side[2] !== "1/2" &&
      !siblings.some((s) => s.replace(/^.*:/, "") === `${side[1] === "left" ? "right" : "left"}-${side[2]}`)
    )
      return {
        message: `Use ${side[1] === "left" ? "start" : "end"}-${side[2]}, or keep ${side[1]} with a comment if the position is physical.`,
      }
  },
  { fixable: true },
)

const allowedIconPx = new Set<number>(Object.values(iconSizes))
const iconSize = elementRule(
  "Icons use the approved sizes",
  (o, report) => {
    if (!/Icon$/.test(tagName(o)) || tagName(o) === "Icon") return
    const size = literal(attribute(o, "size"))
    if (typeof size === "number" && !allowedIconPx.has(size))
      report(`Icon size ${size} is not approved (${[...allowedIconPx].join(", ")} px).`)
    const classes = literal(attribute(o, "className"))
    for (const m of typeof classes === "string"
      ? classes.matchAll(/(?:^|\s)size-(?:\[([\d.]+)px\]|([\d.]+))(?=\s|$)/g)
      : []) {
      const v = m[1] ? Number(m[1]) : Number(m[2]) * 4
      if (v <= 40 && !allowedIconPx.has(v))
        report(`Icon size ${v} px is not approved (${[...allowedIconPx].join(", ")} px).`)
    }
  },
  [],
  "suggestion",
)
const iconStroke = elementRule(
  "Icon strokes stay thin",
  (o, report) => {
    const w = literal(attribute(o, "strokeWidth"))
    if (/Icon$/.test(tagName(o)) && w !== undefined && w !== true && Number(w) > 2)
      report("Icon strokes stay at or below 2. The theme default is 1.6.")
  },
  [],
  "suggestion",
)

const kaiwen = (source: string) => /^@kaiwen-ui\/|^@\/components\/ui\//.test(source)
const variantMap = new Map(
  manifest.items
    .filter((i) => i.package === "@kaiwen-ui/web" && Object.keys(i.variants).length)
    .flatMap((i) =>
      i.exports
        .filter((e) => e.toLowerCase() === i.id.replaceAll("-", ""))
        .map((e) => [e, i.variants] as const),
    ),
)
const deprecatedMap = new Map(
  manifest.items
    .filter((i) => i.deprecated)
    .flatMap((i) => i.exports.map((e) => [e, i.deprecated!] as const)),
)
const importsOf = () => {
  const names = new Map<string, string>()
  return {
    names,
    visit(node: Node) {
      if (kaiwen(node.source.value))
        for (const s of node.specifiers)
          if (s.type === "ImportSpecifier") names.set(s.local.name, s.imported.name)
    },
  }
}
const validVariant: Rule.RuleModule = {
  meta: { type: "problem", docs: { description: "Variants exist on the component" }, schema: [] },
  create(ctx) {
    const { names, visit } = importsOf()
    return {
      ImportDeclaration: visit,
      JSXOpeningElement(o: Node) {
        const variants = variantMap.get(names.get(tagName(o)) ?? "")
        for (const [prop, allowed] of Object.entries(variants ?? {})) {
          const v = literal(attribute(o, prop))
          if (typeof v === "string" && !allowed.includes(v))
            ctx.report({
              node: attribute(o, prop),
              message: `${tagName(o)} has no ${prop} "${v}". Available: ${allowed.join(", ")}.`,
            })
        }
      },
    }
  },
}
const noDeprecated: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: { description: "Deprecated components are replaced" },
    schema: [
      {
        type: "object",
        properties: { names: { type: "object", additionalProperties: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create: (ctx) => ({
    ImportDeclaration(node: Node) {
      if (!kaiwen(node.source.value)) return
      const extra = (ctx.options[0] as { names?: Record<string, string> } | undefined)?.names ?? {}
      for (const s of node.specifiers) {
        const name = s.imported?.name as string | undefined
        const hit = name
          ? (deprecatedMap.get(name) ??
            (extra[name] !== undefined ? { replacement: extra[name] } : undefined))
          : undefined
        if (hit)
          ctx.report({
            node: s,
            message: `${name} is deprecated.${hit.replacement ? ` Use ${hit.replacement}.` : ""}`,
          })
      }
    },
  }),
}
const forbidden: Record<string, [RegExp, string][]> = {
  web: [
    [
      /^react-native(?:$|\/|-(?!web))|^@kaiwen-ui\/native|^expo(?:$|-)/,
      "React Native modules do not run on the web.",
    ],
    [
      /^electron$|^@tauri-apps\//,
      "Use a window adapter from @kaiwen-ui/desktop, so the page still runs in a browser.",
    ],
  ],
  desktop: [
    [
      /^react-native(?:$|\/|-(?!web))|^@kaiwen-ui\/native|^expo(?:$|-)/,
      "React Native modules do not run in a desktop webview.",
    ],
    [
      /^electron$|^node:|^(?:fs|path|child_process|os)$/,
      "Renderer code reaches the system through a preload bridge or adapter.",
    ],
  ],
  native: [
    [
      /^react-dom|^@kaiwen-ui\/(?:web|desktop|templates|inspector)(?:$|\/)|^@radix-ui\/|^radix-ui$|^lucide-react$/,
      "This module needs the DOM. Use @kaiwen-ui/native or lucide-react-native.",
    ],
  ],
}
const platformImports: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "Imports match the target platform" },
    schema: [
      {
        type: "object",
        properties: {
          platform: { enum: ["web", "desktop", "native"] },
          allow: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
  },
  create(ctx) {
    const { platform = "web", allow = [] } = (ctx.options[0] ?? {}) as { platform?: string; allow?: string[] }
    const check = (node: Node) => {
      const source = node.source?.value
      if (typeof source !== "string" || allow.includes(source) || node.importKind === "type") return
      const hit = forbidden[platform]!.find(([p]) => p.test(source))
      if (hit) ctx.report({ node: node.source, message: hit[1] })
    }
    return { ImportDeclaration: check, ExportNamedDeclaration: check, ImportExpression: check }
  },
}
const publicImports: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "Packages are used through their public entry points" },
    schema: [],
  },
  create: (ctx) => ({
    ImportDeclaration(node: Node) {
      if (/^@kaiwen-ui\/[\w-]+\/(?:src|dist)\//.test(node.source.value))
        ctx.report({
          node: node.source,
          message: "Import from the public entry point. Files under src and dist can move.",
        })
    },
  }),
}
const raw: Record<string, string> = {
  button: "Button or IconButton",
  input: "Input, Checkbox, Switch or Slider",
  select: "Select or NativeSelect",
  textarea: "Textarea",
  dialog: "Dialog",
  progress: "Progress",
}
const preferComponents = elementRule(
  "Library controls replace raw HTML controls",
  (o, report) => {
    const name = tagName(o)
    if (
      o.name.type === "JSXIdentifier" &&
      raw[name] &&
      literal(attribute(o, "type")) !== "hidden" &&
      literal(attribute(o, "type")) !== "file"
    )
      report(`Use ${raw[name]} instead of <${name}>, so size, focus and theme stay consistent.`)
  },
  [],
  "suggestion",
)
const density = elementRule(
  "Control heights follow the density setting",
  (o, report) => {
    if (!/^(?:Button|Input|SelectTrigger|InputGroup|IconButton|TabsList|Toggle)$/.test(tagName(o))) return
    const classes = literal(attribute(o, "className"))
    const m = typeof classes === "string" && /(?:^|\s)(h-(?:\d[\d.]*|\[\d[^\]]*\]))(?=\s|$)/.exec(classes)
    if (m) report(`${m[1]} fixes the height for every density. Use the size prop or h-(--k-control).`)
  },
  [],
  "suggestion",
)

const iconButtonName = elementRule("Icon-only buttons have a name", (o, report) => {
  const name = tagName(o)
  if (name === "IconButton") {
    if (!attribute(o, "label") && !hasSpread(o)) report("IconButton needs a label.")
    return
  }
  if (
    !/^(?:Button|button|Toggle|ToggleGroupItem|DropdownMenuTrigger|InputGroupButton)$/.test(name) ||
    attribute(o, "asChild") ||
    named(o)
  )
    return
  if (attribute(o, "children") || hasText(o.parent)) return
  report(`<${name}> has no visible text. Add aria-label.`)
})
const formLabel = elementRule("Form controls have a label", (o, report) => {
  if (
    !/^(?:Input|Textarea|SelectTrigger|Checkbox|Switch|Slider|NativeSelect|ComboboxInput|InputGroupInput|InputOTP|TextInput|input|select|textarea)$/.test(
      tagName(o),
    ) ||
    named(o) ||
    attribute(o, "id") ||
    attribute(o, "hidden") ||
    ["hidden", "submit", "button"].includes(String(literal(attribute(o, "type"))))
  )
    return
  for (let p = o.parent.parent; p; p = p.parent)
    if (
      p.type === "JSXElement" &&
      /^(?:label|Label|FormControl|FormField|FieldLabel)$/.test(tagName(p.openingElement))
    )
      return
  report(`<${tagName(o)}> needs a label: use FieldLabel with a matching id, or aria-label.`)
})
const dialogTitle = elementRule("Dialogs have a title", (o, report) => {
  const m = /^(Dialog|Sheet|Drawer|AlertDialog)Content$/.exec(tagName(o))
  if (!m || named(o) || o.selfClosing) return
  const inside = [...elements(o.parent)]
  if (
    inside.some(
      (e) =>
        tagName(e.openingElement) === `${m[1]}Title` ||
        // SheetBar renders the title of its sheet.
        (m[1] === "Sheet" && tagName(e.openingElement) === "SheetBar") ||
        (/^[A-Z]/.test(tagName(e.openingElement)) &&
          !tagName(e.openingElement).startsWith(m[1]!) &&
          !e.children.length),
    )
  )
    return
  if (
    o.parent.children.some(
      (c: Node) => c.type === "JSXExpressionContainer" && c.expression.type === "Identifier",
    )
  )
    return
  report(`Add ${m[1]}Title. Hide it with sr-only when the design has none.`)
})
const interactive =
  /^(?:button|a|Button|IconButton|Toggle|TabsTrigger|AccordionTrigger|input|select|textarea|Input|Checkbox|Switch|Pressable)$/
const nested = elementRule("Interactive elements are not nested", (o, report) => {
  if (!interactive.test(tagName(o))) return
  for (
    let p = o.parent.parent;
    p && p.type !== "ArrowFunctionExpression" && p.type !== "FunctionExpression" && p.type !== "JSXAttribute";
    p = p.parent
  )
    if (
      p.type === "JSXElement" &&
      /^(?:button|a|Button|TabsTrigger|AccordionTrigger|Pressable)$/.test(tagName(p.openingElement)) &&
      !attribute(p.openingElement, "asChild")
    )
      return report(
        `<${tagName(o)}> inside <${tagName(p.openingElement)}> cannot be reached reliably by keyboard. Place them side by side, or use asChild.`,
      )
})
const keyboard = elementRule("Clickable elements work with the keyboard", (o, report) => {
  if (
    !/^(?:div|span|li|p|section|article|td|tr)$/.test(tagName(o)) ||
    !attribute(o, "onClick") ||
    hasSpread(o)
  )
    return
  if (literal(attribute(o, "role")) === "presentation" || attribute(o, "aria-hidden")) return
  if (
    !attribute(o, "role") ||
    !attribute(o, "tabIndex") ||
    !["onKeyDown", "onKeyUp"].some((n) => attribute(o, n))
  )
    report(`Use a button. Otherwise this <${tagName(o)}> needs role, tabIndex and a key handler.`)
})
const tabindex = elementRule("Focus follows the document order", (o, report) => {
  const v = literal(attribute(o, "tabIndex"))
  if (typeof v === "number" && v > 0) report("A positive tabIndex breaks the focus order. Use 0 or -1.")
})

const letters = /\p{L}{2,}/u
const hardcoded: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: { description: "User-facing text is translatable" },
    schema: [
      {
        type: "object",
        properties: { ignore: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create(ctx) {
    const ignore = ((ctx.options[0] as { ignore?: string[] } | undefined)?.ignore ?? []).map(
      (p) => new RegExp(p, "u"),
    )
    const bad = (text: unknown): text is string =>
      typeof text === "string" && letters.test(text) && !ignore.some((p) => p.test(text.trim()))
    const report = (node: Node, text: string) =>
      ctx.report({
        node,
        message: `"${text.trim().replace(/\s+/g, " ").slice(0, 40)}" is not translatable. Use t("…").`,
      })
    return {
      JSXText(node: Node) {
        if (
          node.parent.type === "JSXElement" &&
          /^(?:code|pre|kbd|Kbd|KbdGroup|style|script|CodeBlock\w*)$/.test(
            tagName(node.parent.openingElement),
          )
        )
          return
        if (bad(node.value)) report(node, node.value)
      },
      JSXAttribute(node: Node) {
        if (
          /^(?:aria-label|aria-description|placeholder|title|alt|label|description|subtitle)$/.test(
            node.name.name,
          )
        ) {
          const v = literal(node)
          if (bad(v)) report(node, v)
        }
      },
    }
  },
}
const messageKeys: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "Message keys exist in every language and get their values" },
    schema: [
      {
        type: "object",
        properties: {
          messages: {
            type: "object",
            additionalProperties: { type: "object", additionalProperties: { type: "string" } },
          },
          functions: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
  },
  create(ctx) {
    const { messages, functions = ["t"] } = (ctx.options[0] ?? {}) as {
      messages?: Record<string, Record<string, string>>
      functions?: string[]
    }
    if (!messages) return {}
    return {
      CallExpression(node: Node) {
        const name = node.callee.type === "MemberExpression" ? node.callee.property.name : node.callee.name
        const key = node.arguments[0]
        if (!functions.includes(name) || key?.type !== "Literal" || typeof key.value !== "string") return
        const missing = Object.entries(messages)
          .filter(([, m]) => !(key.value in m))
          .map(([l]) => l)
        if (missing.length)
          return ctx.report({
            node: key,
            message:
              missing.length === Object.keys(messages).length
                ? `Unknown message key "${key.value}".`
                : `"${key.value}" has no translation for: ${missing.join(", ")}.`,
          })
        const text = Object.values(messages)[0]![key.value]!
        const needed = [...new Set([...text.matchAll(/\{\s*(\w+)\s*(?=[,}])/g)].map((m) => m[1]!))]
        const values = node.arguments[1]
        if (
          values &&
          (values.type !== "ObjectExpression" ||
            values.properties.some((p: Node) => p.type === "SpreadElement"))
        )
          return
        const given = new Set((values?.properties ?? []).map((p: Node) => p.key.name ?? p.key.value))
        const absent = needed.filter((n) => !given.has(n))
        if (absent.length)
          ctx.report({ node, message: `"${key.value}" needs a value for: ${absent.join(", ")}.` })
      },
    }
  },
}

const idPattern = /^[A-Za-z0-9][\w.:/-]{0,199}$/
const sensitive =
  /pass(?:word|code|phrase)|secret|token|api[-_]?key|credential|authorization|cookie|session[-_]?id|clipboard|cvv|card[-_]?number|\biban\b|\bssn\b/i
const semanticIdOf = (o: Node) =>
  attribute(o, "semanticId") ??
  (/^Semantic(?:Page|Region)$/.test(tagName(o)) ? attribute(o, "id") : undefined)
const semanticId: Rule.RuleModule = {
  meta: { type: "problem", docs: { description: "Semantic ids are valid and unique" }, schema: [] },
  create(ctx) {
    const seen = new Map<string, Node>()
    return {
      JSXOpeningElement(o: Node) {
        const attr = semanticIdOf(o)
        const id = literal(attr)
        if (typeof id !== "string") return
        if (!idPattern.test(id))
          return ctx.report({
            node: attr,
            message: `"${id}" is not a valid semantic id. Start with a letter or digit and use letters, digits, . _ : / -`,
          })
        // Two branches of a condition may share an id because only one is mounted.
        const branch = (n: Node): Node | undefined => {
          for (let p = n; p.parent; p = p.parent)
            if (
              p.parent.type === "ConditionalExpression" ||
              p.parent.type === "ReturnStatement" ||
              p.parent.type === "ArrowFunctionExpression"
            )
              return p
          return undefined
        }
        const before = seen.get(id)
        if (before && branch(before) === branch(o))
          ctx.report({ node: attr, message: `Semantic id "${id}" is already used in this tree.` })
        else seen.set(id, o)
      },
    }
  },
}
const semanticRequired = elementRule("Semantic nodes carry the required data", (o, report) => {
  const name = tagName(o)
  if (hasSpread(o)) return
  if (name === "SemanticPage")
    for (const n of ["id", "title"])
      if (!attribute(o, n)) report(`SemanticPage needs ${n === "id" ? "an id" : "a title"}.`)
  if (name === "SemanticRegion" && !attribute(o, "id")) report("SemanticRegion needs an id.")
  if (attribute(o, "semanticAction") && !attribute(o, "semanticId"))
    report("semanticAction needs a semanticId, so the action can be traced to its control.")
})
const actionObject = (node: Node) =>
  (node.callee.name === "useSemanticAction" || node.callee.property?.name === "registerAction") &&
  node.arguments[0]?.type === "ObjectExpression"
    ? node.arguments[0]
    : undefined
const prop = (obj: Node, name: string) =>
  obj.properties.find((p: Node) => p.key && (p.key.name ?? p.key.value) === name)
const semanticAction: Rule.RuleModule = {
  meta: {
    type: "problem",
    docs: { description: "Action registrations and references are complete" },
    schema: [
      {
        type: "object",
        properties: { actions: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create(ctx) {
    const known = (ctx.options[0] as { actions?: string[] } | undefined)?.actions
    const declared = new Set(known)
    const references: [Node, string][] = []
    return {
      CallExpression(node: Node) {
        const obj = actionObject(node)
        if (!obj || obj.properties.some((p: Node) => p.type === "SpreadElement")) return
        for (const n of ["id", "label", "execute"])
          if (!prop(obj, n)) ctx.report({ node: obj, message: `Action registration needs "${n}".` })
        const id = prop(obj, "id")?.value
        if (id?.type === "Literal") {
          declared.add(id.value)
          if (!idPattern.test(String(id.value)))
            ctx.report({ node: id, message: `"${id.value}" is not a valid action id.` })
        }
        if (
          prop(obj, "destructive")?.value?.value === true &&
          !prop(obj, "confirm") &&
          !prop(obj, "confirmation")
        )
          ctx.report({ node: obj, message: "Destructive actions need a confirmation policy." })
      },
      JSXOpeningElement(o: Node) {
        const single = literal(attribute(o, "semanticAction"))
        if (typeof single === "string") references.push([attribute(o, "semanticAction"), single])
        const list = attribute(o, "actionIds")?.value?.expression
        if (list?.type === "ArrayExpression")
          for (const e of list.elements) if (e?.type === "Literal") references.push([e, e.value])
      },
      "Program:exit"() {
        for (const [node, id] of references) {
          if (!idPattern.test(id)) ctx.report({ node, message: `"${id}" is not a valid action id.` })
          else if (known && !declared.has(id))
            ctx.report({ node, message: `Action "${id}" is not registered.` })
        }
      },
    }
  },
}
const semanticSensitive: Rule.RuleModule = {
  meta: { type: "problem", docs: { description: "Semantic metadata holds no private data" }, schema: [] },
  create(ctx) {
    const check = (obj: Node) => {
      for (const p of obj?.type === "ObjectExpression" ? obj.properties : []) {
        const key = p.key?.name ?? p.key?.value
        if (key && sensitive.test(key))
          ctx.report({
            node: p,
            message: `"${key}" looks sensitive. Semantic metadata is visible to tools and exports.`,
          })
        check(p.value)
      }
    }
    return {
      JSXAttribute(node: Node) {
        if (
          ["metadata", "semanticMetadata"].includes(node.name.name) ||
          (node.name.name === "state" && /^Semantic/.test(tagName(node.parent)))
        )
          check(node.value?.expression)
      },
      CallExpression(node: Node) {
        if (
          ["useSemanticNode", "useSemanticPage", "registerNode"].includes(
            node.callee.name ?? node.callee.property?.name,
          )
        )
          for (const a of node.arguments)
            if (a.type === "ObjectExpression") {
              check(prop(a, "metadata")?.value)
              check(prop(a, "state")?.value)
            }
      },
    }
  },
}

export const rules = {
  "no-hardcoded-colors": colorRule,
  "no-dark-colors": darkRule,
  "spacing-scale": spacingRule,
  "type-scale": typeRule,
  "radius-scale": radiusRule,
  "shadow-tokens": shadowRule,
  "motion-tokens": motionRule,
  "no-decoration": decorationRule,
  "icon-size": iconSize,
  "icon-stroke": iconStroke,
  "density-height": density,
  "logical-direction": directionRule,
  "valid-variant": validVariant,
  "no-deprecated": noDeprecated,
  "platform-imports": platformImports,
  "public-imports": publicImports,
  "prefer-components": preferComponents,
  "icon-button-name": iconButtonName,
  "form-label": formLabel,
  "dialog-title": dialogTitle,
  "no-nested-interactive": nested,
  "click-keyboard": keyboard,
  "no-positive-tabindex": tabindex,
  "no-hardcoded-strings": hardcoded,
  "message-keys": messageKeys,
  "semantic-id": semanticId,
  "semantic-required": semanticRequired,
  "semantic-action": semanticAction,
  "semantic-sensitive": semanticSensitive,
} satisfies Record<string, Rule.RuleModule>
export type RuleName = keyof typeof rules
