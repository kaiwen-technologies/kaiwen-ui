---
title: Başlangıç
description: Kaiwen UI'ı paket olarak ya da kaynak koduyla kurun.
---

Kaiwen UI için React 19 ve Tailwind CSS 4 gerekir. Mobil projelerde Expo ya da Uniwind kullanan React Native gerekir.

## Yeni proje

```bash
npx kaiwen-ui create my-app --platform web --starter minimal
```

Masaüstü, mobil ve diğer hazır başlangıçlar için başlangıç projeleri rehberine bakın.

## Var olan web projesi

```bash
pnpm add @kaiwen-ui/web @kaiwen-ui/core lucide-react
```

Stilleri Tailwind'den sonra içe aktarın:

```css
@import "tailwindcss";
@import "@kaiwen-ui/web/styles.css";
```

Uygulamayı bir kez sarın:

```tsx
import { LocaleProvider } from "@kaiwen-ui/core"
import { Toaster, TooltipProvider } from "@kaiwen-ui/web"
import { ThemeProvider, browserStorage } from "@kaiwen-ui/web/theme"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider storage={browserStorage}>
      <ThemeProvider storage={browserStorage}>
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </LocaleProvider>
  )
}
```

Sonra bileşenleri kullanın:

```tsx
import { Button } from "@kaiwen-ui/web"

export const Save = () => <Button>Save</Button>
```

## Paketler

| Paket                                                | İçerik                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `@kaiwen-ui/web`                                     | Web bileşenleri. Ağır olanların kendi girişi var: `/audio`, `/ai`, `/chart`, `/form`, `/response`, `/highlight`, `/orb`. |
| `@kaiwen-ui/desktop`                                 | Pencere çerçevesi, çalışma alanı, yan paneller, ağaçlar, kısayollar, Tauri ve Electron bağdaştırıcıları                  |
| `@kaiwen-ui/native`                                  | React Native bileşenleri. Yerleşimler ve ekranlar `/templates` girişindedir.                                             |
| `@kaiwen-ui/templates`                               | Web ve masaüstü için bloklar, yerleşimler ve sayfalar                                                                    |
| `@kaiwen-ui/core`                                    | Çeviri, saklama arayüzü, ortak tipler                                                                                    |
| `@kaiwen-ui/tokens`                                  | Tokenlar, tema çözümleme ve dışa aktarma                                                                                 |
| `@kaiwen-ui/semantic`                                | İsteğe bağlı anlam ve eylem kayıtları                                                                                    |
| `@kaiwen-ui/inspector`                               | İsteğe bağlı geliştirici denetçisi                                                                                       |
| `@kaiwen-ui/design-lint`                             | ESLint kuralları                                                                                                         |
| `kaiwen-ui`, `@kaiwen-ui/mcp`, `@kaiwen-ui/manifest` | Araçlar ve makinelerin okuyabildiği katalog                                                                              |

Masaüstü ve şablon paketleri Tailwind sınıfları içerir. Tailwind'e yerlerini söyleyin:

```css
@source "../node_modules/@kaiwen-ui/desktop/dist";
@source "../node_modules/@kaiwen-ui/templates/dist";
```

`kaiwen doctor` bunların hepsini kontrol eder.
