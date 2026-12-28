---
title: Çeviri ve diller
description: Diller, çoğullar, biçimlendirme ve sağdan sola yerleşim.
---

Bileşenlerin kendi yazıları İngilizce ve Türkçe olarak hazır gelir. `LocaleProvider` sistem diline en uygun dili seçer ve yapılan seçimi hatırlar.

```tsx
<LocaleProvider
  storage={browserStorage}
  messages={{
    en: { "files.count": "{count, plural, one {# file} other {# files}}" },
    tr: { "files.count": "{count} dosya" },
    de: { "files.count": "{count, plural, one {# Datei} other {# Dateien}}" },
  }}
>
```

`useT()` çeviri işlevini döndürür. `useLocale()` buna dili, yazı yönünü, `setLocale` işlevini ve sayı, tarih ve göreli zaman biçimlendiricilerini ekler.

Bir dilde eksik olan anahtar önce ana dile, sonra İngilizceye düşer. `onMissing` bunu bildirir. `compareCatalogs` bir test için eksik ve fazla anahtarları, farklı yer tutucuları listeler. `message-keys` kuralı bilinmeyen anahtarları siz yazarken bulur.

## Sağdan sola

`LocaleProvider` yazı yönünü bilir. İçine, uygulamanın çevresine `DocumentLocale` koyun: belgenin `lang` ve `dir` değerlerini ayarlar, menülere ve açılır kutulara da aynı yönü verir. Sayfanın yalnızca bir bölümü için `DirectionProvider` kullanın. Bileşenler `ms-2` ve `start-0` gibi mantıksal sınıflar kullanır. `logical-direction` kuralı fiziksel olanları dönüştürür.

## React Native

`expo-localization` paketinden aldığınız `systemLocales` değerini verin. Hermes her sürümde bütün `Intl` sınıflarını içermez. `Intl.PluralRules` ya da `Intl.RelativeTimeFormat` yoksa uygulama başlamadan önce ilgili `@formatjs` tamamlayıcısını yükleyin.
