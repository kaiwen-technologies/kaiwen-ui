---
title: Tema
description: Tokenlar, modlar, yoğunluk, karşıtlık ve dışa aktarma.
---

Tema bir JSON nesnesidir. Adı dışında her şey isteğe bağlıdır.

```ts
import { defineTheme } from "@kaiwen-ui/tokens"

export const theme = defineTheme({
  name: "Forest",
  accent: "#2f7d5b",
  radiusScale: 0.75,
  colors: { dark: { background: "#161816" } },
})
```

Temayı `ThemeProvider` bileşenine verin. Bu bileşen mod, yoğunluk, karşıtlık ve hareket tercihlerini de `localStorage` içinde ya da verdiğiniz `storage` ile saklar:

```tsx
<ThemeProvider theme={theme} defaultMode="system" defaultDensity="compact">
```

`useTheme()` şu anki değerleri ve onları değiştiren işlevleri döndürür. `resolved`, CSS değişkenlerini okuyamayan canvas ve yerel pencereler için düz değerleri tutar.

## Sabit CSS

Sağlayıcıyı kullanmıyorsanız bir stil dosyası üretin; `dark`, `data-density`, `data-contrast` ve `data-motion` değerlerini kök öğeye kendiniz yazın:

```bash
kaiwen theme export theme.json --to css --out src/theme.css
```

Diğer hedefler `tailwind`, `native`, `native-css`, `typescript` ve `json`'dur.

## Temayı kontrol etme

`kaiwen theme validate theme.json` bozuk değerleri hata, zayıf karşıtlığı uyarı olarak bildirir. Yazılar için 4,5:1, denetim kenarlıkları ve büyük işaretler için 3:1 gerekir. Bu sitedeki Tema Stüdyosu aynı kontrolü siz düzenlerken yapar.

## Uyumluluk

shadcn/ui ile ortak olan renk adları aynı anlama gelir, bu yüzden başka kayıtlardan gelen bileşenler de temaya uyar. Kaiwen bunlara yüzey, `brand`, durum, ses ve düzenleyici renklerini ekler.
