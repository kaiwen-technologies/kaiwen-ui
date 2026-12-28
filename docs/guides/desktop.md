---
order: 6
title: Desktop apps
description: Tauri and Electron windows, workspaces and shortcuts.
---

Desktop components never import Tauri or Electron. They talk to a window adapter that you create:

```tsx
import { createTauriAdapter, WindowProvider, WindowTitlebar } from "@kaiwen-ui/desktop"
import { getCurrentWindow } from "@tauri-apps/api/window"

const adapter = createTauriAdapter(getCurrentWindow())

<WindowProvider adapter={adapter}>
  <WindowTitlebar title="Notes" />
</WindowProvider>
```

Tauri needs `core:window:allow-minimize`, `allow-toggle-maximize`, `allow-close` and `allow-start-dragging` in its capability file, and `"decorations": false` for the window.

For Electron, expose the bridge in the preload script and pass it to `createElectronAdapter(window.kaiwenWindow)`. The Electron starter contains the preload and main process code, with context isolation and the sandbox on.

`createWebPreviewAdapter()` simulates window controls for browsers and tests.

## Workspace

`WorkspaceShell` from `@kaiwen-ui/templates` combines a title bar, activity bar, side panels, tabs, bottom panel and status bar. Sizes and open panels are saved through `storage`. `ActivityBar`, `DockPanel`, `EditorTabs`, `FileTree` and `StatusBar` also work alone.

## Shortcuts

`useShortcuts([{ keys: "Mod+S", run: save }])` handles the platform difference. `Mod` is Command on macOS and Control elsewhere. `ShortcutRecorder` lets people change a shortcut.
