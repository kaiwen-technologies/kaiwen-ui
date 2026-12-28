import { createTauriAdapter, createWebPreviewAdapter } from "@kaiwen/ui-desktop"
import { isTauri } from "@tauri-apps/api/core"
import { getCurrentWindow } from "@tauri-apps/api/window"

/** `vite dev` in a browser has no native window, so the title bar is hidden there. */
export const showTitlebar = isTauri()
export const windowAdapter = isTauri() ? createTauriAdapter(getCurrentWindow()) : createWebPreviewAdapter()
export const density = "compact" as const
