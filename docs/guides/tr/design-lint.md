---
title: Tasarım denetleyicisi
description: Tokenlar, erişilebilirlik, çeviri ve anlam için ESLint kuralları.
---

```bash
kaiwen lint
```

ya da `eslint.config.js` içinde:

```js
import { preset } from "@kaiwen-ui/design-lint"

export default [preset("web"), preset("semantic")]
```

| Ayar                       | Ne için                                                     |
| -------------------------- | ----------------------------------------------------------- |
| `recommended`              | Görsel kurallar uyarı, erişilebilirlik hata                 |
| `strict`                   | Her şey hata; ayrıca ham denetimler ve çevrilmemiş metinler |
| `web`, `desktop`, `native` | `recommended` ve ilgili içe aktarma kuralları               |
| `semantic`                 | Kimlikler, zorunlu bilgiler, eylemler ve özel veriler       |

## Ayarlar

`preset(name, overrides, files)` kural ayarlarını alır, `kaiwen.config.json` bunları CLI için tutar:

```json
{
  "preset": "web",
  "rules": { "no-hardcoded-strings": "warn" },
  "messages": { "en": "src/messages/en.json", "tr": "src/messages/tr.json" }
}
```

İstisnayı olduğu yerde açıklayın:

```tsx
{
  /* eslint-disable-next-line kaiwen/no-hardcoded-colors -- brand color of the payment provider */
}
```

`--fix` yalnızca anlamı değiştirmeyen şeyleri düzeltir: ölçek değerleri ve fiziksel yönlerin mantıksal yönlere çevrilmesi. `--format json` CI için rapor yazar, hata varsa çıkış kodu 1 olur.

Elle yazılan CSS için bir Stylelint ayarı var: `import { stylelint } from "@kaiwen-ui/design-lint"`.

Denetleyici kodu okur. Bir yerleşimin anlaşılır, bir metnin yararlı olup olmadığını bilemez; çalışma sırasında oluşturulan sınıf adlarını da göremez.
