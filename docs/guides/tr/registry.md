---
title: Kaynak kaydı
description: Bileşenleri shadcn CLI ile projenize kopyalayın.
---

Her bileşen, blok, yerleşim ve sayfa shadcn CLI ile kaynak kodu olarak da alınabilir. Ayrı bir Kaiwen kurucusu yoktur.

1. Projede `components.json` yoksa `npx shadcn@latest init` çalıştırın.
2. Ad alanını ekleyin:

```json
{
  "registries": {
    "@kaiwen-ui": "https://ui.kaiwen.com.tr/r/{name}.json"
  }
}
```

3. Öğeleri ekleyin:

```bash
npx shadcn@latest add @kaiwen-ui/button
npx shadcn@latest add @kaiwen-ui/audio-recorder
npx shadcn@latest add @kaiwen-ui/workspace-shell
npx shadcn@latest add @kaiwen-ui/page-ai-chat
```

Bir öğe, ihtiyacı olan dosyaları ve npm paketlerini de getirir. İlk öğe, tokenların bulunduğu `components/kaiwen/styles.css` dosyasını da ekler. Bunu Tailwind'den sonra bir kez içe aktarın ve shadcn'in varsayılan `:root` ve `.dark` renklerini kaldırın:

```css
@import "tailwindcss";
@import "./components/kaiwen/styles.css";
```

Dosyalar `components/ui`, `components/audio`, `components/desktop`, `components/blocks` klasör yapısını korur, ortak kod `lib/kaiwen` içine gider.

`page-ai-chat` gibi sayfa öğeleri `components/app-pages` içinde, kendi sayfa ailesini gösteren tek bir dosya oluşturur. Sayfayı değiştirmek için aile dosyasını düzenleyin.

## Paket mi, kaynak kodu mu?

Güncelleme almak istiyorsanız paketleri, bileşenleri değiştirmek istiyorsanız kaynak kodunu kullanın. İkisi birlikte de çalışır, ama o zaman tema ve dil ayarları için iki tarafın sağlayıcıları da gerekir.
