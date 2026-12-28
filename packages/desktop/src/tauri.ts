import { detectPlatform, type DesktopPlatform, type WindowAdapter } from "./adapter.ts"

/** The part of `@tauri-apps/api/window`'s Window that is used. Passing it in keeps Tauri out of this package. */
export interface TauriWindowLike {
  minimize(): Promise<void>
  toggleMaximize(): Promise<void>
  close(): Promise<void>
  startDragging(): Promise<void>
  isMaximized(): Promise<boolean>
  isFullscreen(): Promise<boolean>
  isFocused(): Promise<boolean>
  onResized(handler: () => void): Promise<() => void>
  onFocusChanged(handler: (event: { payload: boolean }) => void): Promise<() => void>
}

/**
 * `createTauriAdapter(getCurrentWindow())`. Requires the core:window permissions
 * allow-minimize, allow-toggle-maximize, allow-close and allow-start-dragging.
 */
export function createTauriAdapter(
  win: TauriWindowLike,
  options: { platform?: DesktopPlatform; openWindow?: WindowAdapter["openWindow"] } = {},
): WindowAdapter {
  const getState = async () => {
    const [maximized, fullscreen, focused] = await Promise.all([
      win.isMaximized(),
      win.isFullscreen(),
      win.isFocused(),
    ])
    return { maximized, fullscreen, focused }
  }
  return {
    kind: "native",
    platform: options.platform ?? detectPlatform(),
    openWindow: options.openWindow,
    getState,
    subscribe(listener) {
      let live = true
      const offs: (() => void)[] = []
      const emit = () =>
        void getState().then(
          (s) => live && listener(s),
          () => {},
        )
      // Listener registration is asynchronous; unsubscribe immediately if we were disposed meanwhile.
      const keep = (p: Promise<() => void>) =>
        void p.then(
          (off) => (live ? offs.push(off) : off()),
          () => {},
        )
      keep(win.onResized(emit))
      keep(win.onFocusChanged(emit))
      return () => {
        live = false
        offs.forEach((off) => off())
      }
    },
    minimize: () => win.minimize(),
    toggleMaximize: () => win.toggleMaximize(),
    close: () => win.close(),
    startDragging: () => win.startDragging(),
  }
}
