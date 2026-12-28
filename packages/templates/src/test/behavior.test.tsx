import { TooltipProvider } from "@kaiwen-ui/web"
import { LocaleProvider } from "@kaiwen-ui/core"
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { templates } from "../catalog.ts"
import { CollectionPage } from "../pages/collection.tsx"
import { collections } from "../pages/collections.tsx"
import { show } from "./suite.tsx"

const load = async (id: string) => (await templates.find((t) => t.id === id)!.load()).default
describe("catalog", () => {
  it("has unique ids and complete copy", () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length)
    for (const t of templates) expect([...t.title, ...t.description].every(Boolean), t.id).toBe(true)
  })
})
describe("behavior", () => {
  it("validates sign-in and reports success", async () => {
    const Page = await load("sign-in")
    show(<Page />)
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }))
    expect(await screen.findAllByRole("alert")).not.toHaveLength(0)
  })
  it("filters, confirms and removes rows in a collection", async () => {
    show(<CollectionPage spec={collections["bookmark-manager"]} />)
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "contrast" } })
    expect(screen.queryByText("MDN: Intl")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Color contrast checker" }))
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }))
    fireEvent.click((await screen.findAllByRole("button", { name: "Delete" })).at(-1)!)
    expect(screen.queryByRole("button", { name: "Color contrast checker" })).toBeNull()
  })
  it("shows loading and error states", () => {
    const { rerender } = render(
      <LocaleProvider locale="en">
        <TooltipProvider>
          <CollectionPage spec={collections["file-manager"]} state="loading" />
        </TooltipProvider>
      </LocaleProvider>,
    )
    expect(document.querySelector("[aria-busy]")).toBeTruthy()
    rerender(
      <LocaleProvider locale="en">
        <TooltipProvider>
          <CollectionPage spec={collections["file-manager"]} state="error" onRetry={() => {}} />
        </TooltipProvider>
      </LocaleProvider>,
    )
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy()
  })
  it("moves kanban cards with the keyboard", async () => {
    const Page = await load("kanban-board")
    show(<Page />)
    fireEvent.keyDown(screen.getByText("Check Turkish strings").closest("li")!, {
      key: "ArrowRight",
      altKey: true,
    })
    expect(screen.getByRole("status").textContent).toContain("In progress")
  })
})
