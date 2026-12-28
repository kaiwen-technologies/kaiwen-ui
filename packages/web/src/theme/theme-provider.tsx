"use client"

import type { PreferenceStorage } from "@kaiwen/ui-core"
import {
  defaultTheme,
  resolveTheme,
  themeVars,
  type Density,
  type MotionPreference,
  type ResolvedTheme,
  type ThemeConfig,
  type ThemeMode,
  type ThemeModePreference,
} from "@kaiwen/ui-tokens"
import * as React from "react"

export interface ThemeState {
  mode: ThemeModePreference
  density: Density
  motion: MotionPreference | "system"
  contrast: "normal" | "high" | "system"
}

export interface ThemeContextValue extends ThemeState {
  theme: ThemeConfig
  resolvedMode: ThemeMode
  resolvedMotion: MotionPreference
  /** Fully resolved values for canvas, WebGL or native windows that cannot read CSS variables. */
  resolved: ResolvedTheme
  setTheme: (theme: ThemeConfig) => void
  setMode: (mode: ThemeModePreference) => void
  setDensity: (density: Density) => void
  setMotion: (motion: ThemeState["motion"]) => void
  setContrast: (contrast: ThemeState["contrast"]) => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

function useMedia(query: string) {
  const subscribe = React.useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    [query],
  )
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

const STORAGE_KEY = "kaiwen-ui"

/** localStorage-backed persistence. Safe during SSR and when storage is blocked. */
export const browserStorage: PreferenceStorage = {
  get(key) {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      // Private mode or blocked storage: the preference simply lasts for this session.
    }
  },
}

const allowed = {
  mode: ["light", "dark", "system"],
  density: ["compact", "comfortable", "touch"],
  motion: ["full", "reduced", "none", "system"],
  contrast: ["normal", "high", "system"],
}
function readState(storage: PreferenceStorage | undefined, key: string, defaults: ThemeState): ThemeState {
  try {
    const saved = JSON.parse(storage?.get(key) ?? "{}") as Record<string, unknown>
    const valid = Object.entries(saved).filter(([k, v]) =>
      allowed[k as keyof ThemeState]?.includes(v as string),
    )
    return { ...defaults, ...Object.fromEntries(valid) }
  } catch {
    return defaults
  }
}

/** The variables written to each element, so that the app's own inline variables are left alone. */
const applied = new WeakMap<HTMLElement, string[]>()

/** Mirrors resolved settings onto an element. Exported so detached windows can reuse it for their document. */
export function applyTheme(
  element: HTMLElement,
  settings: {
    theme: ThemeConfig
    mode: ThemeMode
    density: Density
    motion: MotionPreference
    contrast: "normal" | "high"
  },
) {
  element.classList.toggle("dark", settings.mode === "dark")
  element.style.colorScheme = settings.mode
  element.dataset.density = settings.density
  element.dataset.motion = settings.motion
  element.dataset.contrast = settings.contrast
  const vars = settings.theme === defaultTheme ? {} : themeVars(resolveTheme(settings.theme, settings))
  for (const name of applied.get(element) ?? []) if (!(name in vars)) element.style.removeProperty(name)
  for (const [k, v] of Object.entries(vars)) element.style.setProperty(k, v)
  applied.set(element, Object.keys(vars))
}

export interface ThemeProviderProps {
  children: React.ReactNode
  theme?: ThemeConfig
  defaultMode?: ThemeModePreference
  defaultDensity?: Density
  defaultMotion?: ThemeState["motion"]
  defaultContrast?: ThemeState["contrast"]
  /** Pass `null` to disable persistence, or your own adapter. */
  storage?: PreferenceStorage | null
  storageKey?: string
  /** Element that receives the theme. Defaults to the document root, so portals inherit it. */
  target?: HTMLElement
}

export function ThemeProvider({
  children,
  theme: themeProp,
  defaultMode = "system",
  defaultDensity = "comfortable",
  defaultMotion = "system",
  defaultContrast = "system",
  storage = browserStorage,
  storageKey = STORAGE_KEY,
  target,
}: ThemeProviderProps) {
  const store = storage ?? undefined
  const [ownTheme, setTheme] = React.useState<ThemeConfig>(themeProp ?? defaultTheme)
  const [lastProp, setLastProp] = React.useState(themeProp)
  if (themeProp !== lastProp) {
    setLastProp(themeProp)
    setTheme(themeProp ?? defaultTheme)
  }
  const [state, setState] = React.useState(() =>
    readState(store, storageKey, {
      mode: defaultMode,
      density: defaultDensity,
      motion: defaultMotion,
      contrast: defaultContrast,
    }),
  )
  const update = React.useCallback(
    (patch: Partial<ThemeState>) =>
      setState((s) =>
        Object.entries(patch).every(([k, v]) => s[k as keyof ThemeState] === v) ? s : { ...s, ...patch },
      ),
    [],
  )
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) first.current = false
    else store?.set(storageKey, JSON.stringify(state))
  }, [state, store, storageKey])

  const systemDark = useMedia("(prefers-color-scheme: dark)")
  const systemReduced = useMedia("(prefers-reduced-motion: reduce)")
  const systemContrast = useMedia("(prefers-contrast: more)")
  const mode: ThemeMode = state.mode === "system" ? (systemDark ? "dark" : "light") : state.mode
  const motion: MotionPreference =
    state.motion === "system" ? (systemReduced ? "reduced" : "full") : state.motion
  const contrast = state.contrast === "system" ? (systemContrast ? "high" : "normal") : state.contrast

  React.useLayoutEffect(() => {
    applyTheme(target ?? document.documentElement, {
      theme: ownTheme,
      mode,
      density: state.density,
      motion,
      contrast,
    })
  }, [target, ownTheme, mode, state.density, motion, contrast])

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      ...state,
      theme: ownTheme,
      resolvedMode: mode,
      resolvedMotion: motion,
      resolved: resolveTheme(ownTheme, { mode, density: state.density, motion, contrast }),
      setTheme,
      setMode: (m) => update({ mode: m }),
      setDensity: (density) => update({ density }),
      setMotion: (m) => update({ motion: m }),
      setContrast: (c) => update({ contrast: c }),
    }),
    [state, ownTheme, mode, motion, contrast, update],
  )
  return <ThemeContext value={value}>{children}</ThemeContext>
}

export function useTheme(): ThemeContextValue {
  const value = React.useContext(ThemeContext)
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>.")
  return value
}
/** Like useTheme, but returns null instead of throwing when there is no provider. */
export const useOptionalTheme = () => React.useContext(ThemeContext)

export interface ThemeScopeProps extends React.ComponentProps<"div"> {
  theme?: ThemeConfig
  mode?: ThemeMode
  density?: Density
}

/** Re-themes a subtree. Portaled overlays still follow the root unless given a container inside the scope. */
export function ThemeScope({ theme, mode, density, className, style, ...props }: ThemeScopeProps) {
  const parent = useOptionalTheme()
  const m = mode ?? parent?.resolvedMode ?? "light"
  const d = density ?? parent?.density ?? "comfortable"
  const config = theme ?? parent?.theme ?? defaultTheme
  const vars = React.useMemo(() => themeVars(resolveTheme(config, { mode: m, density: d })), [config, m, d])
  return (
    <div
      data-slot="theme-scope"
      data-density={d}
      className={[m === "dark" ? "dark" : "light", "bg-background text-foreground", className]
        .filter(Boolean)
        .join(" ")}
      style={{ ...(vars as React.CSSProperties), colorScheme: m, ...style }}
      {...props}
    />
  )
}

/** Inline in <head> before styles load to avoid a flash of the wrong theme. */
export const themeInitScript = (storageKey = STORAGE_KEY) =>
  `(()=>{try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)})||"{}"),e=document.documentElement,d=s.mode==="dark"||((!s.mode||s.mode==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";if(s.density)e.dataset.density=s.density}catch(_){}})()`
