import type { ThemeConfig, Density, ThemeModePreference } from "@kaiwen/ui-tokens"

/** Display settings a preview frame receives from the page around it. */
export interface FrameSettings {
  theme?: ThemeConfig
  mode?: ThemeModePreference
  density?: Density
  locale?: string
}
type Message =
  | { source: "kaiwen-docs"; type: "ready" }
  | { source: "kaiwen-docs"; type: "settings"; settings: FrameSettings }

const isMessage = (e: MessageEvent): e is MessageEvent<Message> =>
  e.origin === window.location.origin && (e.data as Message | undefined)?.source === "kaiwen-docs"
const post = (target: Window, message: Message) => target.postMessage(message, window.location.origin)

/** Page side: answers a frame that reports ready, and returns a function that pushes later changes. */
export function connectFrame(frame: HTMLIFrameElement, current: () => FrameSettings) {
  const send = () => {
    if (frame.contentWindow)
      post(frame.contentWindow, { source: "kaiwen-docs", type: "settings", settings: current() })
  }
  const listen = (e: MessageEvent) => {
    if (isMessage(e) && e.data.type === "ready" && e.source === frame.contentWindow) send()
  }
  window.addEventListener("message", listen)
  return { send, disconnect: () => window.removeEventListener("message", listen) }
}
/** Frame side. */
export function receiveSettings(onSettings: (s: FrameSettings) => void) {
  const listen = (e: MessageEvent) => {
    if (isMessage(e) && e.data.type === "settings" && e.source === window.parent) onSettings(e.data.settings)
  }
  window.addEventListener("message", listen)
  if (window.parent !== window) post(window.parent, { source: "kaiwen-docs", type: "ready" })
  return () => window.removeEventListener("message", listen)
}
