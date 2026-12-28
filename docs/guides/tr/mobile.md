---
title: Mobil uygulamalar
description: React Native bileşenleri, stiller ve dağıtım.
---

`@kaiwen-ui/native`; React Native Reusables, rn-primitives ve Tailwind 4'ü React Native'e getiren Uniwind üzerine kuruludur.

```bash
npx expo install @kaiwen-ui/native @kaiwen-ui/core uniwind tailwindcss lucide-react-native \
  react-native-gesture-handler react-native-reanimated react-native-worklets \
  react-native-safe-area-context react-native-screens react-native-svg
```

```css
@import "tailwindcss";
@import "uniwind";
@import "@kaiwen-ui/native/styles.css";
```

Metro ayarını `withUniwindConfig` ile sarın. Menülerin ve iletişim kutularının açılacak bir yeri olsun diye uygulamadan sonra `PortalHost` ekleyin. Kurulumun tamamı Expo başlangıç projesindedir.

## Web'den farkları

- Yazı, içinde bulunduğu görünümden stil almaz. Bileşenler yazı stilini context ile iletir; içlerinde `Text` kullanın.
- Menüler dokununca, ipuçları uzun basınca açılır.
- Yoğunluk `touch`'tır: denetimler en az 44 pt yüksektir.
- Ses kaydı ve dosya seçimi sizin verdiğiniz Expo modüllerini kullanır, paket onlar olmadan da çalışır. `createExpoRecorder` ve belge seçici yardımcısı `@kaiwen-ui/native/expo` içindedir.

## Kaynak koduyla kurulum

React Native Reusables aynı kayıt biçimini kullandığı için shadcn CLI mobil bileşenleri de kopyalar. Öğe adları `rn-` ile başlar:

```bash
npx shadcn@latest add @kaiwen-ui/rn-button
```

Bunun için `components.json` ve `tsconfig.json` içinde `@/*` yol kısaltması gerekir. `components/kaiwen/styles.css` dosyasını Uniwind'den sonra içe aktarın. Uniwind'i ve `PortalHost`'u yine elle kurmanız gerekir.
