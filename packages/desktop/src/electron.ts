import { detectPlatform, type DesktopPlatform, type WindowAdapter, type WindowState } from "./adapter.ts"

/** Shape the preload script must expose, e.g. as `window.kaiwenWindow`. See docs/desktop.md for the main-process side. */
export interface ElectronWindowBridge {
  platform: string
  getState(): Promise<WindowState>
  onState(listener: (state: WindowState) => void): () => void
  minimize(): Promise<void>
  toggleMaximize(): Promise<void>
  close(): Promise<void>
}
const platforms: Record<string, DesktopPlatform> = { win32: "windows", darwin: "macos", linux: "linux" }

export function createElectronAdapter(bridge: ElectronWindowBridge): WindowAdapter {
  return {
    kind: "native",
    platform: platforms[bridge.platform] ?? detectPlatform(),
    getState: () => bridge.getState(),
    subscribe: (listener) => bridge.onState(listener),
    minimize: () => bridge.minimize(),
    toggleMaximize: () => bridge.toggleMaximize(),
    close: () => bridge.close(),
  }
}
