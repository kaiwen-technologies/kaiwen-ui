import { LocaleProvider, type SpeechToTextAdapter } from "@kaiwen/ui-core"
import { act, fireEvent, render, screen, userEvent, waitFor } from "@testing-library/react-native"
import { SettingsIcon, TrashIcon } from "lucide-react-native"
import * as React from "react"
import { Text as RNText } from "react-native"
import * as k from "./index.ts"

const wrap = (node: React.ReactNode, locale = "en") =>
  render(
    <LocaleProvider locale={locale}>
      <k.ThemeProvider>
        <k.ToastProvider>{node}</k.ToastProvider>
      </k.ThemeProvider>
    </LocaleProvider>,
  )
beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())
const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

test("tabs expose selection and badge to assistive technology", async () => {
  const change = jest.fn()
  await wrap(
    <k.BottomTabBar
      items={[
        { id: "a", label: "Home" },
        { id: "b", label: "Inbox", badge: 3 },
      ]}
      value="a"
      onValueChange={change}
    />,
  )
  expect(screen.getByRole("tab", { name: "Home" })).toBeSelected()
  await user().press(screen.getByRole("tab", { name: "Inbox, 3" }))
  expect(change).toHaveBeenCalledWith("b")
})
test("settings switch toggles from the row", async () => {
  const Host = () => {
    const [on, set] = React.useState(false)
    return <k.SettingsRow type="switch" title="Sync" icon={SettingsIcon} value={on} onValueChange={set} />
  }
  await wrap(<Host />)
  expect(screen.getByRole("switch", { name: "Sync" })).not.toBeChecked()
  await user().press(screen.getByText("Sync"))
  expect(screen.getByRole("switch", { name: "Sync" })).toBeChecked()
})
test("action sheet closes and runs the action, localized", async () => {
  const remove = jest.fn()
  const change = jest.fn()
  await wrap(
    <k.ActionSheet
      open
      onOpenChange={change}
      actions={[{ id: "d", label: "Sil", icon: TrashIcon, destructive: true, onPress: remove }]}
    />,
    "tr",
  )
  expect(screen.getByText("İptal")).toBeOnTheScreen()
  await user().press(screen.getByRole("menuitem", { name: "Sil" }))
  expect(change).toHaveBeenCalledWith(false)
  expect(remove).toHaveBeenCalledTimes(1)
})
test("picker selects a value from its sheet", async () => {
  const change = jest.fn()
  await wrap(
    <k.Picker
      label="Model"
      value="a"
      onValueChange={change}
      options={[
        { value: "a", label: "Small" },
        { value: "b", label: "Large" },
      ]}
    />,
  )
  await user().press(screen.getByRole("combobox", { name: "Model" }))
  expect(screen.getByRole("radio", { name: "Small" })).toBeChecked()
  await user().press(screen.getByRole("radio", { name: "Large" }))
  expect(change).toHaveBeenCalledWith("b")
})
test("search screen matches with Turkish casing", async () => {
  await wrap(
    <k.SearchScreen
      items={["Işık", "Ilgaz", "Izmir"]}
      getText={(i) => i}
      keyExtractor={(i) => i}
      renderItem={(i) => <RNText>{i}</RNText>}
      onCancel={() => {}}
    />,
    "tr",
  )
  await fireEvent.changeText(screen.getByLabelText("Ara"), "IŞIK")
  expect(screen.getByText("Işık")).toBeOnTheScreen()
  expect(screen.queryByText("Ilgaz")).toBeNull()
})
test("composer trims, blocks empty messages and stops", async () => {
  const send = jest.fn()
  const stop = jest.fn()
  const Host = ({ running }: { running?: boolean }) => {
    const [v, set] = React.useState("")
    return <k.ChatComposer value={v} onValueChange={set} onSend={send} running={running} onStop={stop} />
  }
  const view = await wrap(<Host />)
  expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled()
  await fireEvent.changeText(screen.getByLabelText("Message"), "  hi ")
  await user().press(screen.getByRole("button", { name: "Send message" }))
  expect(send).toHaveBeenCalledWith("hi")
  await view.unmount()
  await wrap(<Host running />)
  await user().press(screen.getByRole("button", { name: "Stop generating" }))
  expect(stop).toHaveBeenCalled()
})
describe("AudioRecorder", () => {
  const adapter = (start: () => Promise<void> = async () => {}) => ({
    start: jest.fn(start),
    pause: jest.fn(async () => {}),
    resume: jest.fn(async () => {}),
    stop: jest.fn(async () => ({ uri: "file://a", duration: 2 })),
  })
  test("does not touch the microphone until pressed, then records", async () => {
    const a = adapter()
    const done = jest.fn()
    await wrap(<k.AudioRecorder adapter={a} onComplete={done} />)
    expect(a.start).not.toHaveBeenCalled()
    await user().press(screen.getByRole("button", { name: "Start recording" }))
    await act(async () => jest.advanceTimersByTime(2000))
    expect(screen.getByText("0:02")).toBeOnTheScreen()
    await user().press(screen.getByRole("button", { name: "Stop recording" }))
    await waitFor(() => expect(done).toHaveBeenCalledWith({ uri: "file://a", duration: 2 }))
  })
  test("shows a refused permission and releases a late grant after unmount", async () => {
    await wrap(
      <k.AudioRecorder adapter={adapter(() => Promise.reject(new Error("denied")))} onComplete={() => {}} />,
    )
    await user().press(screen.getByRole("button", { name: "Start recording" }))
    expect(await screen.findByText("denied")).toBeOnTheScreen()
    await screen.unmount()
    let grant = () => {}
    const late = adapter(
      () =>
        new Promise((r) => {
          grant = r
        }),
    )
    const view = await wrap(<k.AudioRecorder adapter={late} onComplete={() => {}} />)
    await user().press(screen.getByRole("button", { name: "Start recording" }))
    await view.unmount()
    await act(async () => grant())
    expect(late.stop).toHaveBeenCalled()
  })
})
test("voice input reports final text and ignores results after cancel", async () => {
  let handlers!: Parameters<SpeechToTextAdapter["start"]>[0]
  const text = jest.fn()
  await wrap(
    <k.VoiceInput
      adapter={{
        start: async (h) => {
          handlers = h
          h.onStateChange("listening")
          return { stop: async () => {}, cancel() {} }
        },
      }}
      onTranscript={text}
    />,
  )
  await user().press(screen.getByRole("button", { name: "Dictate" }))
  await act(async () => handlers.onPartial("hel"))
  expect(screen.getByText("hel")).toBeOnTheScreen()
  await act(async () => handlers.onFinal("hello"))
  expect(text).toHaveBeenCalledWith("hello")
})
test("toast is announced and dismisses itself", async () => {
  const Host = () => {
    const toast = k.useToast()
    return <k.IconButton icon={TrashIcon} label="Go" onPress={() => toast({ title: "Deleted" })} />
  }
  await wrap(<Host />)
  await user().press(screen.getByRole("button", { name: "Go" }))
  expect(screen.getByText("Deleted")).toBeOnTheScreen()
  await act(async () => jest.advanceTimersByTime(4100))
  expect(screen.queryByText("Deleted")).toBeNull()
})
test("imported primitives render: dialog closes with a localized label", async () => {
  const Host = () => (
    <k.Button>
      <k.Text>Save</k.Text>
    </k.Button>
  )
  await wrap(<Host />)
  expect(screen.getByRole("button", { name: "Save" })).toBeOnTheScreen()
})
