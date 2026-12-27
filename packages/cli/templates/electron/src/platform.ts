import { createElectronAdapter, createWebPreviewAdapter, type ElectronWindowBridge } from "@kaiwen/ui-desktop"

declare global {
  interface Window {
    kaiwenWindow?: ElectronWindowBridge
  }
}
const bridge = window.kaiwenWindow
/** `vite` in a browser has no preload script, so the title bar is hidden there. */
export const showTitlebar = !!bridge
export const windowAdapter = bridge ? createElectronAdapter(bridge) : createWebPreviewAdapter()
export const density = "compact" as const
