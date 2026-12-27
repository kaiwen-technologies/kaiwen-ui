import { IntlMessageFormat } from "intl-messageformat"
import { en, tr, type MessageKey, type Messages } from "./messages.ts"

export type MessageValues = Record<string, string | number | boolean | Date | null | undefined>
export type Catalogs = Record<string, Messages>

export interface I18nOptions {
  locale: string
  /** Extra or replacement messages per locale. They win over the built-in ones. */
  messages?: Catalogs
  fallbackLocale?: string
  onMissing?: (key: string, locale: string) => void
}

export const builtInMessages: Catalogs = { en, tr }
const rtlLanguages = new Set(["ar", "he", "fa", "ur", "ps", "dv", "yi", "ckb", "sd", "ug"])

export const languageOf = (locale: string) => locale.toLowerCase().split(/[-_]/)[0] ?? locale
export const directionOf = (locale: string): "ltr" | "rtl" =>
  rtlLanguages.has(languageOf(locale)) ? "rtl" : "ltr"

/** Picks the best supported locale from a preference list such as navigator.languages. */
export function matchLocale(
  preferred: readonly string[],
  supported: readonly string[],
  fallback = "en",
): string {
  for (const p of preferred) {
    const exact = supported.find((s) => s.toLowerCase() === p.toLowerCase())
    const hit = exact ?? supported.find((s) => languageOf(s) === languageOf(p))
    if (hit) return hit
  }
  return fallback
}

export function createI18n({ locale, messages = {}, fallbackLocale = "en", onMissing }: I18nOptions) {
  const chain = [...new Set([locale, languageOf(locale), fallbackLocale, "en"])]
  const compiled = new Map<string, IntlMessageFormat>()

  function lookup(key: string): { text: string; locale: string } | null {
    for (const l of chain) {
      const text = messages[l]?.[key] ?? builtInMessages[l]?.[key]
      if (text !== undefined) return { text, locale: l }
    }
    return null
  }

  function t(key: MessageKey | (string & {}), values?: MessageValues): string {
    const hit = lookup(key)
    if (!hit || languageOf(hit.locale) !== languageOf(locale)) onMissing?.(key, locale)
    if (!hit) return key
    if (!hit.text.includes("{")) return hit.text
    let message = compiled.get(key)
    if (!message) compiled.set(key, (message = new IntlMessageFormat(hit.text, hit.locale)))
    return String(message.format(values as Record<string, string>))
  }

  const number = (v: number, o?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, o).format(v)

  return {
    locale,
    direction: directionOf(locale),
    t,
    number,
    currency: (v: number, currency: string, o?: Intl.NumberFormatOptions) =>
      number(v, { style: "currency", currency, ...o }),
    percent: (v: number, o?: Intl.NumberFormatOptions) =>
      number(v, { style: "percent", maximumFractionDigits: 0, ...o }),
    date: (v: Date | number, o: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) =>
      new Intl.DateTimeFormat(locale, o).format(v),
    time: (v: Date | number, o: Intl.DateTimeFormatOptions = { timeStyle: "short" }) =>
      new Intl.DateTimeFormat(locale, o).format(v),
    relativeTime(v: Date | number, now: Date | number = Date.now()) {
      const s = (Number(v) - Number(now)) / 1000
      const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ["year", 31536000],
        ["month", 2592000],
        ["week", 604800],
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
      ]
      const [unit, size] = units.find(([, n]) => Math.abs(s) >= n) ?? (["second", 1] as const)
      return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(Math.trunc(s / size), unit)
    },
    fileSize(bytes: number) {
      const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"]
      const i = bytes < 1 ? 0 : Math.min(units.length - 1, Math.floor(Math.log10(bytes) / 3))
      return number(bytes / 1000 ** i, {
        style: "unit",
        unit: units[i],
        unitDisplay: "short",
        maximumFractionDigits: i ? 1 : 0,
      })
    },
    compare: new Intl.Collator(locale, { numeric: true, sensitivity: "base" }).compare,
    upper: (s: string) => s.toLocaleUpperCase(locale),
    lower: (s: string) => s.toLocaleLowerCase(locale),
  }
}
export type I18n = ReturnType<typeof createI18n>

/** 75 → "1:15", 3725 → "1:02:05". Digits stay ASCII so tabular layouts keep their width. */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const s = Math.floor(seconds)
  const [h, m, r] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), String(s % 60).padStart(2, "0")]
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`
}

const placeholders = (s: string) =>
  [...new Set([...s.matchAll(/\{\s*(\w+)/g)].map((m) => m[1]))].sort().join()

/** Compares a catalog with a reference one; used by tests, the CLI and consumers' CI. */
export function compareCatalogs(reference: Messages, candidate: Messages) {
  return {
    missing: Object.keys(reference).filter((k) => !(k in candidate)),
    extra: Object.keys(candidate).filter((k) => !(k in reference)),
    placeholderMismatch: Object.keys(reference).filter(
      (k) =>
        candidate[k] !== undefined &&
        !/plural|select/.test(reference[k]!) &&
        placeholders(reference[k]!) !== placeholders(candidate[k]!),
    ),
  }
}
