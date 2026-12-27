import type { SemanticStore } from "./store.ts"

const attribute = "data-semantic-instance"
export const elementFor = (instanceId: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[${attribute}="${CSS.escape(instanceId)}"]`)

/** Reports DOM focus to the store with two delegated listeners. */
export function observeFocus(store: SemanticStore, target: Document | HTMLElement = document) {
  const onIn = (e: Event) =>
    store.reportFocus(
      (e.target as Element | null)?.closest?.(`[${attribute}]`)?.getAttribute(attribute) ?? null,
    )
  const onOut = (e: Event) => {
    if (!(e as FocusEvent).relatedTarget) store.reportFocus(null)
  }
  target.addEventListener("focusin", onIn)
  target.addEventListener("focusout", onOut)
  return () => {
    target.removeEventListener("focusin", onIn)
    target.removeEventListener("focusout", onOut)
  }
}

/** Opt-in visibility tracking for selected nodes, via IntersectionObserver. */
export function observeVisibility(
  store: SemanticStore,
  instanceIds: Iterable<string>,
  root: ParentNode = document,
) {
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries)
      store.updateNode(e.target.getAttribute(attribute)!, { state: { visible: e.isIntersecting } })
  })
  for (const id of instanceIds) {
    const el = elementFor(id, root)
    if (el) observer.observe(el)
  }
  return () => observer.disconnect()
}

/** Draws an outline over the element of a node until disposed. Returns null if it is not rendered in this document. */
export function highlightNode(instanceId: string, root: Document = document): (() => void) | null {
  const el = elementFor(instanceId, root)
  if (!el) return null
  const box = root.createElement("div")
  box.setAttribute("aria-hidden", "true")
  box.dataset.semanticHighlight = ""
  Object.assign(box.style, {
    position: "fixed",
    zIndex: "2147483647",
    pointerEvents: "none",
    border: "1px solid var(--ring, #3465c4)",
    background: "color-mix(in oklab, var(--ring, #3465c4) 14%, transparent)",
    borderRadius: "3px",
  })
  const place = () => {
    const r = el.getBoundingClientRect()
    Object.assign(box.style, {
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    })
  }
  place()
  root.body.append(box)
  const win = root.defaultView
  win?.addEventListener("scroll", place, true)
  win?.addEventListener("resize", place)
  return () => {
    box.remove()
    win?.removeEventListener("scroll", place, true)
    win?.removeEventListener("resize", place)
  }
}
