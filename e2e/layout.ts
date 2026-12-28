import type { Page } from "@playwright/test"

/**
 * Finds layout mistakes that a reader sees at once and no other check reports: a box that scrolls sideways
 * without being made for it, two controls on top of each other, and list options that touch the edge or the search field.
 */
export const layoutMistakes = (page: Page) =>
  page.evaluate(() => {
    const found = new Set<string>()
    const name = (e: Element) =>
      `${e.tagName.toLowerCase()}[${e.getAttribute("data-slot") ?? ""}] "${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 40)}"`
    const shown = (e: Element) => {
      const { width, height } = e.getBoundingClientRect()
      return (
        width > 1 &&
        height > 1 &&
        !e.closest("[aria-hidden=true], [inert]") &&
        (e as HTMLElement).checkVisibility({ opacityProperty: true, visibilityProperty: true })
      )
    }
    // Code, tables, tabs, boards and carousels move sideways on purpose and can be reached with the keyboard or have focusable content.
    const sideways =
      "pre, [role=tablist], [role=grid], [role=toolbar], [data-scroll-x], [data-slot=table-container], [data-slot=carousel-content]"
    for (const e of document.querySelectorAll("body *"))
      if (
        /auto|scroll/.test(getComputedStyle(e).overflowX) &&
        e.scrollWidth > e.clientWidth + 1 &&
        !e.matches(sideways) &&
        !e.matches("textarea") &&
        !e.querySelector(":scope > table, :scope > * > table") &&
        shown(e)
      )
        found.add(`scrolls sideways: ${name(e)}`)
    const controls = [
      ...document.querySelectorAll("button, a[href], input:not([type=hidden]), textarea, [role=combobox]"),
    ].filter(shown)
    const boxes = controls.map((e) => e.getBoundingClientRect())
    for (let i = 0; i < controls.length; i++)
      for (let j = i + 1; j < controls.length; j++) {
        const [a, b, p, q] = [controls[i]!, controls[j]!, boxes[i]!, boxes[j]!]
        const left = Math.max(p.left, q.left)
        const top = Math.max(p.top, q.top)
        const width = Math.min(p.right, q.right) - left
        const height = Math.min(p.bottom, q.bottom) - top
        if (width < 4 || height < 4 || a.contains(b) || b.contains(a)) continue
        // Only what is really in front of the other counts, not what a dialog covers.
        const top1 = document.elementsFromPoint(left + width / 2, top + height / 2)
        const at = [a, b].map((e) => top1.findIndex((t) => e.contains(t)))
        if (at.every((n) => n >= 0) && Math.abs(at[0]! - at[1]!) < 4)
          found.add(`overlap: ${name(a)} and ${name(b)}`)
      }
    for (const list of document.querySelectorAll("[role=listbox], [role=menu]")) {
      const option = list.querySelector("[role=option], [role^=menuitem]")
      const popup = list.closest("[data-radix-popper-content-wrapper] > *, [role=dialog]")
      if (!option || !popup || !shown(option)) continue
      const o = option.getBoundingClientRect()
      const p = popup.getBoundingClientRect()
      if (o.left - p.left < 4 || p.right - o.right < 4) found.add(`option touches the edge: ${name(option)}`)
      const search = popup.querySelector("[data-slot=input-group], input")
      if (search && list.scrollTop === 0 && o.top - search.getBoundingClientRect().bottom < 3)
        found.add(`option touches the search field: ${name(option)}`)
    }
    return [...found]
  })
