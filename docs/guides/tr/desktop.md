---
title: Masaüstü uygulamaları
description: Tauri ve Electron pencereleri, çalışma alanları ve kısayollar.
---

Masaüstü bileşenleri Tauri'yi ya da Electron'u asla içe aktarmaz. Sizin oluşturduğunuz bir pencere bağdaştırıcısıyla konuşurlar:

```tsx
import { createTauriAdapter, WindowProvider, WindowTitlebar } from "@kaiwen-ui/desktop"
import { getCurrentWindow } from "@tauri-apps/api/window"

const adapter = createTauriAdapter(getCurrentWindow())

<WindowProvider adapter={adapter}>
  <WindowTitlebar title="Notes" />
</WindowProvider>
```

Tauri için yetki dosyasında `core:window:allow-minimize`, `allow-toggle-maximize`, `allow-close` ve `allow-start-dragging`, pencere ayarında da `"decorations": false` gerekir.

Electron'da köprüyü preload betiğinde açın ve `createElectronAdapter(window.kaiwenWindow)` işlevine verin. Electron başlangıç projesinde preload ve ana süreç kodu hazırdır; bağlam yalıtımı ve korumalı alan açıktır.

`createWebPreviewAdapter()` tarayıcı ve testler için pencere düğmelerini taklit eder.

## Çalışma alanı

`@kaiwen-ui/templates` içindeki `WorkspaceShell`; başlık çubuğunu, etkinlik çubuğunu, yan panelleri, sekmeleri, alt paneli ve durum çubuğunu birleştirir. Boyutlar ve açık paneller `storage` ile saklanır. `ActivityBar`, `DockPanel`, `EditorTabs`, `FileTree` ve `StatusBar` tek başlarına da çalışır.

## Kısayollar

`useShortcuts([{ keys: "Mod+S", run: save }])` platform farkını halleder. `Mod`, macOS'ta Command, diğerlerinde Control tuşudur. `ShortcutRecorder` insanların kısayolu değiştirmesini sağlar.
