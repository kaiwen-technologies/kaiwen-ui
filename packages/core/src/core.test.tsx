import { act, render, renderHook, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import {
  LocaleProvider,
  compareCatalogs,
  createI18n,
  createMemoryStorage,
  en,
  formatDuration,
  matchLocale,
  tr,
  useHistory,
  useLocale,
} from "./index.ts"

describe("i18n", () => {
  it("has a complete Turkish catalog", () => {
    expect(compareCatalogs(en, tr)).toEqual({ missing: [], extra: [], placeholderMismatch: [] })
  })
  it("interpolates, pluralizes and falls back", () => {
    const onMissing = vi.fn()
    const i = createI18n({ locale: "de", messages: { de: { "common.close": "Schließen" } }, onMissing })
    expect(i.t("common.close")).toBe("Schließen")
    expect(onMissing).not.toHaveBeenCalled()
    expect(i.t("common.items", { count: 2 })).toBe("2 items")
    expect(onMissing).toHaveBeenCalledWith("common.items", "de")
    expect(i.t("nope.nope")).toBe("nope.nope")
  })
  it("respects Turkish casing, sorting and formats", () => {
    const i = createI18n({ locale: "tr" })
    expect(i.upper("istanbul")).toBe("İSTANBUL")
    expect(i.lower("ISPARTA")).toBe("ısparta")
    expect(["zeytin", "çilek", "ceviz", "şeker", "süt"].sort(i.compare)).toEqual([
      "ceviz",
      "çilek",
      "süt",
      "şeker",
      "zeytin",
    ])
    expect(i.number(1234.5)).toBe("1.234,5")
    expect(i.fileSize(1_500_000)).toContain("1,5")
    expect(i.relativeTime(0, 86_400_000)).toBe("dün")
  })
  it("matches locales and direction", () => {
    expect(matchLocale(["fr-FR", "tr-TR"], ["en", "tr"])).toBe("tr")
    expect(createI18n({ locale: "ar-EG" }).direction).toBe("rtl")
    expect(formatDuration(3725)).toBe("1:02:05")
  })
})

describe("LocaleProvider", () => {
  it("switches and persists the locale", () => {
    const storage = createMemoryStorage()
    let api!: ReturnType<typeof useLocale>
    const Probe = () => ((api = useLocale()), (<p>{api.t("common.close")}</p>))
    render(
      <LocaleProvider defaultLocale="en" storage={storage}>
        <Probe />
      </LocaleProvider>,
    )
    screen.getByText("Close")
    act(() => api.setLocale("tr"))
    screen.getByText("Kapat")
    expect(storage.get("kaiwen-locale")).toBe("tr")
  })
})

it("useHistory undoes and redoes", () => {
  const { result } = renderHook(() => useHistory(0))
  act(() => result.current.set(1))
  act(() => result.current.set(2))
  act(() => result.current.undo())
  expect(result.current.value).toBe(1)
  act(() => result.current.redo())
  expect(result.current.value).toBe(2)
  expect(result.current.canRedo).toBe(false)
})
