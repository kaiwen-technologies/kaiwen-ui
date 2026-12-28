# @kaiwen-ui/desktop

Window chrome, dock panels, file trees, tabs, a command palette and shortcuts for desktop apps. Works with Tauri, Electron and a simulated window in the browser.

## Install

```bash
npm install @kaiwen-ui/desktop @kaiwen-ui/web @kaiwen-ui/core lucide-react
```

```css
@import "tailwindcss";
@import "@kaiwen-ui/web/styles.css";
@source "../node_modules/@kaiwen-ui/desktop/dist";
```

## Use

```tsx
import { createTauriAdapter, WindowProvider, WindowTitlebar } from "@kaiwen-ui/desktop"
import { getCurrentWindow } from "@tauri-apps/api/window"

const adapter = createTauriAdapter(getCurrentWindow())

export const App = () => (
  <WindowProvider adapter={adapter}>
    <WindowTitlebar title="Notes" />
  </WindowProvider>
)
```

Use `createElectronAdapter` for Electron and `createWebPreviewAdapter` for the browser. The package imports neither Tauri nor Electron itself.

New app? `npx kaiwen-ui create my-app --platform tauri --starter workspace`

## Links

- [Desktop guide](https://ui.kaiwen.com.tr/docs/desktop)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
