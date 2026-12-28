import * as React from "react"
import { languageOf } from "./i18n.ts"
import { useLocale } from "./react.tsx"

/** Copy that ships in English and Turkish. A missing translation is a type error. */
export type L = readonly [en: string, tr: string]

/** Resolves bilingual copy for the active locale. Languages other than Turkish fall back to English. */
export function useText() {
  const { locale } = useLocale()
  return React.useCallback(
    (text: L | string) => (typeof text === "string" ? text : text[languageOf(locale) === "tr" ? 1 : 0]),
    [locale],
  )
}
export type TextFn = ReturnType<typeof useText>
