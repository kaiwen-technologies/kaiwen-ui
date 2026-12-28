---
title: Başlangıç projeleri
description: Web, Tauri, Electron ve Expo için çalışan projeler.
---

```bash
npx kaiwen-ui create my-app --platform tauri --starter workspace --semantic
```

| Başlangıç                                             | Platformlar                |
| ----------------------------------------------------- | -------------------------- |
| `minimal`                                             | web, tauri, electron, expo |
| `workspace`, `editor`, `agents`, `developer`, `admin` | web, tauri, electron       |
| `ai-chat`, `audio`                                    | web, tauri, electron, expo |
| `mobile-productivity`                                 | expo                       |

Her projede gezinme, verisi saklanan bir sayfa, tema ve dil ayarları, hata sınırı, İngilizce ve Türkçe metin, tasarım denetleyicisi ve README bulunur. Başlangıçlar tek bir kaynağı paylaşır: her biri bir şablon sayfaları listesidir. Kendi verinizi bağlayana kadar sayfalar örnek veri gösterir.

`--semantic` anlam kaydını ve geliştirme için denetçiyi ekler. `--install` bağımlılıkları `--pm` ile seçtiğiniz `npm`, `pnpm`, `yarn` ya da `bun` aracıyla kurar.

`--packages <klasör>` npm kaydı yerine paketlenmiş dosyaları kullanır. Başlangıçlar yayından önce böyle test edilir.

Tauri için Rust gerekir. iOS derlemeleri için macOS ve Xcode, Android derlemeleri için Android SDK gerekir.
