import { LocaleProvider } from "@kaiwen-ui/core"
import { act, render, screen, userEvent } from "@testing-library/react-native"
import * as React from "react"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { ThemeProvider, ToastProvider } from "../index.ts"
import { mobileTemplates, screens } from "./index.ts"

const show = (node: React.ReactNode, locale = "en") =>
  render(
    <LocaleProvider locale={locale}>
      <GestureHandlerRootView>
        <ThemeProvider>
          <ToastProvider>{node}</ToastProvider>
        </ThemeProvider>
      </GestureHandlerRootView>
    </LocaleProvider>,
  )
type Json = string | { props: Record<string, unknown>; children: Json[] | null } | Json[] | null
/** Everything a person can see or hear, in order. */
const words = (n: Json): string =>
  n === null
    ? ""
    : typeof n === "string"
      ? n
      : Array.isArray(n)
        ? n.map(words).join("|")
        : [n.props["aria-label"] ?? n.props.accessibilityLabel, n.props.placeholder, words(n.children)]
            .filter(Boolean)
            .join("|")
const content = () => words(screen.toJSON() as Json)
beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())
const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

test.each(mobileTemplates.map((t) => t.id))(
  "%s renders in English and Turkish and names every control",
  async (id) => {
    const Screen = screens[id]
    const errors = jest.spyOn(console, "error").mockImplementation(() => {})
    const view = await show(<Screen />)
    const english = content()
    for (const role of ["button", "checkbox", "switch", "tab", "radio", "slider"] as const)
      for (const node of screen.queryAllByRole(role)) expect(node).toHaveAccessibleName()
    await view.unmount()
    await show(<Screen />, "tr")
    expect(content()).not.toBe(english)
    expect(errors.mock.calls.map((c) => String(c[0]).slice(0, 300))).toEqual([])
    errors.mockRestore()
  },
)
test("login validates before submitting", async () => {
  await show(React.createElement(screens["mobile-login"]))
  await user().press(screen.getByRole("button", { name: "Sign in" }))
  expect(screen.getByText("Enter a valid email address.")).toBeOnTheScreen()
  await user().type(screen.getByLabelText("Email"), "ada@example.com")
  await user().type(screen.getByLabelText("Password"), "secret")
  await user().press(screen.getByRole("button", { name: "Sign in" }))
  await act(async () => jest.advanceTimersByTime(700))
  expect(screen.getByText("Signed in.")).toBeOnTheScreen()
})
test("tasks can be added", async () => {
  await show(React.createElement(screens["mobile-task-manager"]))
  await user().type(screen.getByLabelText("New task"), "Call Deniz")
  await user().press(screen.getByRole("button", { name: "Add task" }))
  expect(screen.getByText("Call Deniz")).toBeOnTheScreen()
})
test("files push and pop folders", async () => {
  await show(React.createElement(screens["mobile-file-browser"]))
  await user().press(screen.getByText("Audio"))
  expect(screen.getByText("standup.wav")).toBeOnTheScreen()
  await user().press(screen.getByRole("button", { name: "Back" }))
  expect(screen.getByText("README.md")).toBeOnTheScreen()
})
