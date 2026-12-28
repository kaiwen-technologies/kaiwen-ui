import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { builtInMessages, createI18n, matchLocale, type Catalogs, type I18n } from "./i18n.ts"
import type { MessageKey } from "./messages.ts"
import type { PreferenceStorage } from "./storage.ts"

interface LocaleContextValue extends I18n {
  /** The stored preference; may be "system". */
  preference: string
  locales: string[]
  setLocale: (locale: string) => void
}

const fallback: LocaleContextValue = {
  ...createI18n({ locale: "en" }),
  preference: "en",
  locales: Object.keys(builtInMessages),
  setLocale: () => {},
}
const LocaleContext = createContext(fallback)

export interface LocaleProviderProps {
  children: ReactNode
  /** Controlled locale. Omit to let the provider manage it. */
  locale?: string
  defaultLocale?: string
  messages?: Catalogs
  /** Languages reported by the platform, best first. Defaults to navigator.languages when present. */
  systemLocales?: readonly string[]
  storage?: PreferenceStorage
  storageKey?: string
  onLocaleChange?: (locale: string) => void
  onMissing?: (key: string, locale: string) => void
}

const detect = (): readonly string[] => (typeof navigator === "undefined" ? [] : (navigator.languages ?? []))

export function LocaleProvider({
  children,
  locale,
  defaultLocale = "system",
  messages,
  systemLocales,
  storage,
  storageKey = "kaiwen-locale",
  onLocaleChange,
  onMissing,
}: LocaleProviderProps) {
  const parent = useContext(LocaleContext)
  const [stored, setStored] = useState(() => storage?.get(storageKey) ?? defaultLocale)
  const preference = locale ?? stored
  const locales = useMemo(
    () => [...new Set([...parent.locales, ...Object.keys(messages ?? {})])],
    [messages, parent.locales],
  )
  const setLocale = useCallback(
    (next: string) => {
      setStored(next)
      storage?.set(storageKey, next)
      onLocaleChange?.(next)
    },
    [storage, storageKey, onLocaleChange],
  )
  const value = useMemo(() => {
    const active = preference === "system" ? matchLocale(systemLocales ?? detect(), locales) : preference
    return { ...createI18n({ locale: active, messages, onMissing }), preference, locales, setLocale }
  }, [preference, systemLocales, locales, messages, onMissing, setLocale])
  return <LocaleContext value={value}>{children}</LocaleContext>
}

export const useLocale = () => useContext(LocaleContext)
export const useT = () => useContext(LocaleContext).t

/** Renders a built-in message where a hook would be awkward, e.g. inside a visually hidden label. */
export function Msg({ id, values }: { id: MessageKey; values?: Parameters<I18n["t"]>[1] }) {
  return <>{useT()(id, values)}</>
}
