"use client"

import * as React from "react"

export type DesktopPlatform = "windows" | "macos" | "linux" | "web"
export interface WindowState {
  maximized: boolean
  fullscreen: boolean
  focused: boolean
}

/** Everything the window components need from a host. Implementations live in ./tauri.ts, ./electron.ts and here. */
export interface WindowAdapter {
  /** "simulated" adapters never control a real window; the UI labels their buttons accordingly. */
  kind: "native" | "simulated"
  platform: DesktopPlatform
  getState(): Promise<WindowState>
  subscribe(listener: (state: WindowState) => void): () => void
  minimize(): Promise<void>
  toggleMaximize(): Promise<void>
  close(): Promise<void>
  /** Begins a native drag. Undefined when the host drags through CSS (Electron) or cannot drag (web). */
  startDragging?(): Promise<void>
  /** Opens another OS window, if the host allows it. */
  openWindow?(options: {
    label: string
    url: string
    title?: string
    width?: number
    height?: number
  }): Promise<void>
}

export function createWebPreviewAdapter(platform: DesktopPlatform = "windows"): WindowAdapter {
  let state: WindowState = { maximized: false, fullscreen: false, focused: true }
  const listeners = new Set<(s: WindowState) => void>()
  return {
    kind: "simulated",
    platform,
    getState: async () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    minimize: async () => {},
    close: async () => {},
    async toggleMaximize() {
      state = { ...state, maximized: !state.maximized }
      listeners.forEach((l) => l(state))
    },
  }
}

export function detectPlatform(
  userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent,
): DesktopPlatform {
  if (/Windows/.test(userAgent)) return "windows"
  if (/Mac OS X|Macintosh/.test(userAgent)) return "macos"
  if (/Linux|X11/.test(userAgent)) return "linux"
  return "web"
}

const preview = createWebPreviewAdapter()
const WindowContext = React.createContext<{ adapter: WindowAdapter; state: WindowState }>({
  adapter: preview,
  state: { maximized: false, fullscreen: false, focused: true },
})

export function WindowProvider({
  adapter = preview,
  children,
}: {
  adapter?: WindowAdapter
  children: React.ReactNode
}) {
  const [state, setState] = React.useState<WindowState>({
    maximized: false,
    fullscreen: false,
    focused: true,
  })
  React.useEffect(() => {
    let live = true
    void adapter.getState().then(
      (s) => live && setState(s),
      () => {},
    )
    const off = adapter.subscribe((s) => live && setState(s))
    return () => {
      live = false
      off()
    }
  }, [adapter])
  const value = React.useMemo(() => ({ adapter, state }), [adapter, state])
  return React.createElement(WindowContext, { value }, children)
}
export const useWindow = () => React.useContext(WindowContext)
