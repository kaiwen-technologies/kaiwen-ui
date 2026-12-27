import type { SemanticStore } from "@kaiwen/ui-semantic"
import { fontSizes, iconSizes, radii } from "@kaiwen/ui-tokens"

export interface Finding {
  rule: string
  severity: "error" | "warning"
  message: string
  element?: Element
}

const skip = "[data-kaiwen-inspector]"
const describe = (el: Element) =>
  `${el.tagName.toLowerCase()}${el.getAttribute("data-slot") ? `[data-slot=${el.getAttribute("data-slot")}]` : ""}`
const near = (v: number, allowed: number[]) => allowed.some((a) => Math.abs(a - v) < 0.51)

/**
 * Checks rendered elements against the design tokens. `fontScale` is the root font size divided by 16,
 * so user zoom does not produce false reports. Only the first few hundred findings are kept.
 */
export function auditDesign(
  root: ParentNode = document,
  store?: SemanticStore | null,
  { minTarget = 0, limit = 200 } = {},
): Finding[] {
  const out: Finding[] = []
  const icons = Object.values(iconSizes)
  const sizes = Object.values(fontSizes)
  const corners = [0, ...Object.values(radii)]
  const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
  for (const el of root.querySelectorAll<HTMLElement>("*")) {
    if (out.length >= limit) break
    if (el.closest(skip)) continue
    const css = getComputedStyle(el)
    if (css.display === "none") continue
    const add = (rule: string, message: string, severity: Finding["severity"] = "warning") =>
      out.push({ rule, message: `${describe(el)}: ${message}`, severity, element: el })
    if (el.matches("svg.lucide")) {
      const w = parseFloat(css.width) / scale
      if (w && !near(w, icons)) add("icon-size", `${w}px icon; use ${icons.join(", ")}.`)
      continue
    }
    if (el.closest("svg")) continue
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())
    const size = parseFloat(css.fontSize) / scale
    if (hasText && size && !near(size, sizes) && !el.closest("[data-slot=prose]"))
      add("font-size", `${size}px text is not in the type scale.`)
    const radius = parseFloat(css.borderTopLeftRadius)
    const box = el.getBoundingClientRect()
    const round =
      radius >= Math.min(box.width, box.height) / 2 && box.width > 0 && Math.abs(box.width - box.height) < 2
    if (radius && !css.borderTopLeftRadius.includes("%") && !round && radius < 100 && !near(radius, corners))
      add("radius", `${radius}px radius is not a token.`)
    if (/gradient\(/.test(css.backgroundImage))
      add("gradient", "gradients are not part of the visual language.")
    if (
      /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(
        el.getAttribute("style")?.replace(/--[\w-]+:[^;]+;?/g, "") ?? "",
      )
    )
      add("inline-color", "hardcoded color in style attribute.")
    if (el.matches("button, a[href], input, [role=button], [role=tab]")) {
      if (minTarget && box.width && Math.min(box.width, box.height) < minTarget)
        add(
          "target-size",
          `${Math.round(box.width)}×${Math.round(box.height)} target is below ${minTarget}px.`,
        )
      if (
        el.matches("button, a[href]") &&
        !el.textContent?.trim() &&
        !el.getAttribute("aria-label") &&
        !el.getAttribute("aria-labelledby") &&
        !el.title &&
        !el.closest("[aria-hidden=true]")
      )
        add("accessible-name", "control has no accessible name.", "error")
    }
  }
  if (store) {
    const seen = new Map<string, number>()
    for (const n of store.findNodes({})) {
      const key = `${n.windowId ?? ""}/${n.id}`
      seen.set(key, (seen.get(key) ?? 0) + 1)
      for (const a of n.actionIds ?? [])
        if (!store.getAction(a))
          out.push({
            rule: "semantic-action",
            severity: "error",
            message: `${n.id} refers to the unregistered action "${a}".`,
          })
    }
    for (const [key, count] of seen)
      if (count > 1)
        out.push({
          rule: "semantic-id",
          severity: "warning",
          message: `${key.slice(key.indexOf("/") + 1)} is registered ${count} times.`,
        })
  }
  return out
}

/** Runs axe-core, loaded on demand. */
export async function auditAccessibility(root: Element | Document = document): Promise<Finding[]> {
  const { default: axe } = await import("axe-core")
  const result = await axe.run({ include: root, exclude: [skip] } as never, { resultTypes: ["violations"] })
  return result.violations.flatMap((v) =>
    v.nodes.map((n): Finding => {
      const selector = n.target[0]
      return {
        rule: v.id,
        severity: v.impact === "critical" || v.impact === "serious" ? "error" : "warning",
        message: v.help,
        element: typeof selector === "string" ? (document.querySelector(selector) ?? undefined) : undefined,
      }
    }),
  )
}
