import * as React from "react"

const base = import.meta.env.BASE_URL
export const href = (path: string) => base + path.replace(/^\//, "")
const read = () => "/" + decodeURIComponent(window.location.pathname).slice(base.length).replace(/\/$/, "")
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => {
    listeners.delete(f)
  }
}

export const usePath = () => React.useSyncExternalStore(subscribe, read)
export function navigate(path: string) {
  window.history.pushState(null, "", href(path))
  emit()
}
/** Turns clicks on ordinary links to this site into client-side navigation. */
export function installRouter() {
  window.addEventListener("popstate", emit)
  document.addEventListener("click", (e) => {
    const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null
    if (
      !link ||
      e.defaultPrevented ||
      e.button ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      link.target ||
      link.hasAttribute("download")
    )
      return
    const url = new URL(link.href)
    if (url.origin !== window.location.origin || !url.pathname.startsWith(base) || url.hash) return
    if (/^(r|mobile|frame)\//.test(url.pathname.slice(base.length)) || /\.\w+$/.test(url.pathname)) return
    e.preventDefault()
    if (url.href !== window.location.href) {
      window.history.pushState(null, "", url.href)
      emit()
    }
  })
}
