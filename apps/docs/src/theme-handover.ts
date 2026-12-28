import type { ThemeConfig } from "@kaiwen-ui/tokens"
import { defaultTheme } from "@kaiwen-ui/tokens"
import { browserStorage } from "@kaiwen-ui/web/theme"
import { navigate } from "./router.ts"

/** The themes of the Studio in this browser. */
export interface Library {
  active: string
  themes: { id: string; config: ThemeConfig }[]
}
export const libraryKey = "kaiwen-studio"
export const defaultLibrary: Library = {
  active: "default",
  themes: [{ id: "default", config: defaultTheme }],
}

/** Adds a theme to the Studio and opens it there. Sending one again replaces it. */
export function handOver(config: ThemeConfig) {
  let library = defaultLibrary
  try {
    const saved = JSON.parse(browserStorage.get(libraryKey) ?? "null") as Library | null
    if (Array.isArray(saved?.themes)) library = saved
  } catch {
    // An unreadable library is replaced, as the Studio does.
  }
  const id = "home"
  const themes = [...library.themes.filter((t) => t.id !== id), { id, config }]
  browserStorage.set(libraryKey, JSON.stringify({ active: id, themes }))
  navigate("/studio")
}
