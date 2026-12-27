---
order: 4
title: Localization
description: Languages, plurals, formatting and right-to-left layouts.
---

English and Turkish are built in for everything the components say themselves. `LocaleProvider` picks the best language of the system and remembers a choice.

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

`useT()` returns the translate function. `useLocale()` adds the locale, direction, `setLocale` and formatters for numbers, dates and relative time.

A key missing in one language falls back to the base language, then to English. `onMissing` reports it. `compareCatalogs` lists missing keys, extra keys and different placeholders for a test. The `message-keys` lint rule finds unknown keys while you write.

## Right to left

`LocaleProvider` knows the direction. Put `DocumentLocale` inside it, around the app: it sets `lang` and `dir` on the document and gives menus and popovers the same direction. Use `DirectionProvider` for a part of the page only. Components use logical classes such as `ms-2` and `start-0`. The `logical-direction` rule converts physical ones.

## React Native

Pass `systemLocales` from `expo-localization`. Hermes does not include every `Intl` class on every version. If `Intl.PluralRules` or `Intl.RelativeTimeFormat` is missing, load the matching `@formatjs` polyfill before the app starts.
