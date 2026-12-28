import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  docs,
  getItem,
  listItems,
  manifest,
  registryName,
  searchItems,
  starters,
  upstream,
  upstreamCoverage,
} from "./index.ts"

const ids = new Set(manifest.items.map((i) => i.id))
describe("manifest", () => {
  it("has unique ids and valid references", () => {
    expect(ids.size).toBe(manifest.items.length)
    for (const i of manifest.items) {
      expect(existsSync(i.file), i.file).toBe(true)
      for (const r of [...i.uses, ...i.related, ...i.overlaps])
        expect(ids.has(r), `${i.id} → ${r}`).toBe(true)
    }
  })
  it("has unique registry names", () => {
    const names = manifest.items.filter((i) => i.registry).map((i) => i.registry)
    expect(new Set(names).size).toBe(names.length)
  })
  it("credits every adapted component", () => {
    for (const i of manifest.items)
      if (i.adaptationStatus !== "original")
        expect(i.source, i.id).toMatchObject({
          license: "MIT",
          url: expect.stringContaining("https://"),
          revision: expect.stringMatching(/^[\da-f]{40}$/),
        })
  })
  it("records a decision for every upstream item", () => {
    for (const u of upstream.items) {
      if (u.status === "excluded") expect(u.note, u.name).toBeTruthy()
      else if (u.kind !== "block")
        expect(
          u.local.every((l) => ids.has(l)),
          `${u.source}/${u.name}: ${u.local.join(", ")}`,
        ).toBe(true)
    }
  })
  it("adds up coverage", () => {
    for (const c of upstreamCoverage())
      expect(c.adapted + c.reimplemented + c.merged + c.covered + c.excluded).toBe(c.total)
  })
})
it("searches in both languages", () => {
  expect(searchItems("button")[0]!.id).toMatch(/^(native\/)?button$/)
  expect(searchItems("ses kaydedici").length).toBeGreaterThan(0)
  expect(searchItems("zzzz")).toEqual([])
  expect(getItem("Button")!.id).toBe("button")
  expect(listItems({ kind: "template", platform: "web" })).toHaveLength(178)
})
it("names registry items without slashes", () =>
  expect(
    ["button", "native/button", "template/ai-chat", "native/template/mobile-chat"].map(registryName),
  ).toEqual(["button", "rn-button", "page-ai-chat", "rn-page-mobile-chat"]))
it("links guides and starters", () => {
  expect(docs.length).toBeGreaterThan(10)
  for (const s of starters) expect(s.platforms.length).toBeGreaterThan(0)
})
