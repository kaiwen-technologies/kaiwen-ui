import { useLocale, type PreferenceStorage } from "@kaiwen-ui/core"
import {
  defaultTheme,
  nativeVars,
  resolveTheme,
  type Density,
  type MotionPreference,
  type ResolvedTheme,
  type ThemeConfig,
  type ThemeMode,
  type ThemeModePreference,
} from "@kaiwen-ui/tokens"
import * as React from "react"
import { AccessibilityInfo, useColorScheme } from "react-native"
import { Uniwind } from "uniwind"

export interface NativeThemeState {
  mode: ThemeModePreference
  density: Density
  motion: MotionPreference | "system"
  contrast: "normal" | "high"
}
export interface NativeThemeContextValue extends NativeThemeState {
  theme: ThemeConfig
  resolvedMode: ThemeMode
  /** Plain numbers and hex colors for navigation themes, charts and native modules. */
  resolved: ResolvedTheme
  setTheme: (theme: ThemeConfig) => void
  update: (patch: Partial<NativeThemeState>) => void
}
const ThemeContext = React.createContext<NativeThemeContextValue | null>(null)

const allowed: Record<keyof NativeThemeState, string[]> = {
  mode: ["light", "dark", "system"],
  density: ["compact", "comfortable", "touch"],
  motion: ["full", "reduced", "none", "system"],
  contrast: ["normal", "high"],
}
function read(storage: PreferenceStorage | undefined, key: string): Partial<NativeThemeState> {
  try {
    const saved = JSON.parse(storage?.get(key) ?? "{}") as Record<string, unknown>
    return Object.fromEntries(
      Object.entries(saved).filter(([k, v]) => allowed[k as keyof NativeThemeState]?.includes(v as string)),
    )
  } catch {
    return {}
  }
}

export interface ThemeProviderProps {
  children: React.ReactNode
  theme?: ThemeConfig
  defaults?: Partial<NativeThemeState>
  storage?: PreferenceStorage
  storageKey?: string
}

/** Applies a Kaiwen theme to every `className` in the app through Uniwind. Render it once, near the root. */
export function ThemeProvider({
  children,
  theme: initial = defaultTheme,
  defaults,
  storage,
  storageKey = "kaiwen-ui",
}: ThemeProviderProps) {
  const [theme, setTheme] = React.useState(initial)
  const [state, setState] = React.useState<NativeThemeState>(() => ({
    mode: "system",
    density: "touch",
    motion: "system",
    contrast: "normal",
    ...defaults,
    ...read(storage, storageKey),
  }))
  const system = useColorScheme()
  const [systemReduced, setSystemReduced] = React.useState(false)
  React.useEffect(() => {
    let active = true
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => active && setSystemReduced(v))
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setSystemReduced)
    return () => {
      active = false
      sub.remove()
    }
  }, [])

  const resolvedMode: ThemeMode =
    state.mode === "system" ? (system === "dark" ? "dark" : "light") : state.mode
  const motion = state.motion === "system" ? (systemReduced ? "reduced" : "full") : state.motion
  const { density, contrast } = state
  const resolved = React.useMemo(
    () => resolveTheme(theme, { mode: resolvedMode, density, contrast, motion }),
    [theme, resolvedMode, density, contrast, motion],
  )

  React.useLayoutEffect(() => {
    // Both themes are refreshed so a later mode switch shows the right values at once.
    for (const mode of ["light", "dark"] as const)
      Uniwind.updateCSSVariables(mode, nativeVars(resolveTheme(theme, { mode, density, contrast, motion })))
  }, [theme, density, contrast, motion])
  React.useLayoutEffect(() => Uniwind.setTheme(state.mode), [state.mode])

  const update = React.useCallback(
    (patch: Partial<NativeThemeState>) =>
      setState((prev) => {
        const next = { ...prev, ...patch }
        storage?.set(storageKey, JSON.stringify(next))
        return next
      }),
    [storage, storageKey],
  )
  const value = React.useMemo(
    () => ({ ...state, theme, resolvedMode, resolved, setTheme, update }),
    [state, theme, resolvedMode, resolved, update],
  )
  return <ThemeContext value={value}>{children}</ThemeContext>
}

const fallback = resolveTheme(defaultTheme, { mode: "light", density: "touch" })
export function useTheme(): NativeThemeContextValue {
  const value = React.useContext(ThemeContext)
  if (!value) throw new Error("useTheme must be used inside ThemeProvider.")
  return value
}
/** Resolved tokens for code that cannot use classes. Works without a provider. */
export const useTokens = (): ResolvedTheme => React.useContext(ThemeContext)?.resolved ?? fallback
/** Animation time in ms, already 0 when motion is reduced. */
export const useDuration = (token: keyof ResolvedTheme["durations"]) => useTokens().durations[token]
export const useIsRTL = () => useLocale().direction === "rtl"
