import type { AST, Rule } from "eslint"

/** The parts of ESTree and JSX the rules read. Parser types differ between ESTree and TypeScript, so nodes stay loose here. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- see above
export type Node = any
export type Ctx = Rule.RuleContext

const classFunctions = new Set(["cn", "cva", "clsx", "cx", "twMerge", "twJoin", "tv"])
const classAttribute = /^(className|class)$|ClassName$/

/** Whether a string holds Tailwind classes: a className attribute or a class helper call. */
export function isClassString(node: Node): boolean {
  let child = node
  for (let p = node.parent; p; child = p, p = p.parent) {
    if (p.type === "JSXAttribute") return classAttribute.test(p.name.name)
    if (p.type === "CallExpression")
      return p.callee.type === "Identifier" && classFunctions.has(p.callee.name) && p.callee !== child
    if (p.type === "Property" && p.key === child) return p.value.type !== "Literal"
    if (p.type === "BinaryExpression" && p.operator !== "+") return false
    if (
      ["JSXElement", "FunctionDeclaration", "ExpressionStatement", "SwitchCase", "MemberExpression"].includes(
        p.type,
      )
    )
      return false
  }
  return false
}
export interface ClassToken {
  raw: string
  variants: string[]
  name: string
  range: [number, number]
  siblings: string[]
}
/** Splits a string or template part into classes with their source position. */
export function classTokens(node: Node, ctx: Ctx): ClassToken[] {
  const text = ctx.sourceCode.getText(node)
  const siblings = text.replace(/^["'`}]|(\$\{|["'`])$/g, "").split(/\s+/)
  return [...text.matchAll(/[^\s"'`{}$]+/g)].map((m) => {
    const raw = m[0]
    const parts = raw.split(/:(?![^[(]*[\])])/)
    const last = parts.pop()!
    const lead = raw.length - last.length
    const name = last.replace(/^!|!$/g, "")
    const start = node.range[0] + m.index + lead + (last.startsWith("!") ? 1 : 0)
    return { raw, variants: parts, name, range: [start, start + name.length], siblings }
  })
}
/** Rule that inspects one class at a time. Return a message, optionally with a replacement that keeps the meaning. */
export function classRule(
  description: string,
  check: (t: ClassToken, options: Node) => { message: string; fix?: string } | undefined,
  options: { fixable?: boolean; schema?: Rule.RuleMetaData["schema"] } = {},
): Rule.RuleModule {
  return {
    meta: {
      type: "suggestion",
      docs: { description },
      schema: options.schema ?? [],
      ...(options.fixable && { fixable: "code" as const }),
    },
    create(ctx) {
      const visit = (node: Node) => {
        if ((node.type === "Literal" && typeof node.value !== "string") || !isClassString(node)) return
        for (const token of classTokens(node, ctx)) {
          const hit = check(token, ctx.options[0] ?? {})
          if (hit)
            ctx.report({
              loc: {
                start: ctx.sourceCode.getLocFromIndex(token.range[0]),
                end: ctx.sourceCode.getLocFromIndex(token.range[1]),
              },
              message: hit.message,
              fix:
                hit.fix === undefined ? null : (f) => f.replaceTextRange(token.range as AST.Range, hit.fix!),
            })
        }
      }
      return { Literal: visit, TemplateElement: visit }
    },
  }
}
export const attributes = (opening: Node): Node[] =>
  opening.attributes.filter((a: Node) => a.type === "JSXAttribute")
export const attribute = (opening: Node, name: string): Node =>
  attributes(opening).find((a) => a.name.name === name)
export const hasSpread = (opening: Node) =>
  opening.attributes.some((a: Node) => a.type === "JSXSpreadAttribute")
export const tagName = (opening: Node): string => {
  const n = opening.name
  return n.type === "JSXMemberExpression"
    ? n.property.name
    : n.type === "JSXNamespacedName"
      ? n.name.name
      : n.name
}
/** Literal value of an attribute, `true` for a bare one, undefined when it is computed. */
export function literal(attr: Node): string | number | boolean | undefined {
  if (!attr) return undefined
  if (attr.value === null) return true
  const v = attr.value.type === "JSXExpressionContainer" ? attr.value.expression : attr.value
  if (v.type === "Literal") return v.value
  if (v.type === "TemplateLiteral" && !v.expressions.length) return v.quasis[0].value.cooked
  if (v.type === "UnaryExpression" && v.operator === "-" && v.argument.type === "Literal")
    return -v.argument.value
  return undefined
}
/** Text a screen reader could use as a name: literal text, expressions and nested components other than icons. */
export function hasText(el: Node): boolean {
  return el.children.some((c: Node) => {
    if (c.type === "JSXText") return /\S/.test(c.value)
    if (c.type === "JSXExpressionContainer") {
      const e = c.expression
      return !(e.type === "JSXEmptyExpression" || e.type === "JSXElement"
        ? !(e.type === "JSXElement" && hasText(e)) && true
        : false)
    }
    if (c.type === "JSXFragment") return hasText(c)
    if (c.type !== "JSXElement") return false
    const name = tagName(c.openingElement)
    if (/Icon$|^svg$|^Spinner$/.test(name)) return !!attribute(c.openingElement, "aria-label")
    return (
      !!attribute(c.openingElement, "aria-label") ||
      !!attribute(c.openingElement, "alt") ||
      hasText(c) ||
      (/^[A-Z]/.test(name) && !c.children.length)
    )
  })
}
export function* elements(root: Node): Generator<Node> {
  for (const c of root.children ?? []) {
    if (c.type === "JSXElement") yield c
    if (c.type === "JSXElement" || c.type === "JSXFragment") yield* elements(c)
    else if (c.type === "JSXExpressionContainer") yield* inExpression(c.expression)
  }
}
function* inExpression(e: Node): Generator<Node> {
  if (!e) return
  if (e.type === "JSXElement") {
    yield e
    yield* elements(e)
  } else if (e.type === "JSXFragment") yield* elements(e)
  else if (e.type === "LogicalExpression") yield* inExpression(e.right)
  else if (e.type === "ConditionalExpression") {
    yield* inExpression(e.consequent)
    yield* inExpression(e.alternate)
  }
}
