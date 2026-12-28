---
order: 3
title: Theming
description: Tokens, modes, density, contrast and exports.
---

A theme is a JSON object. Everything except the name is optional.

```ts
import { defineTheme } from "@kaiwen-ui/tokens"

export const theme = defineTheme({
  name: "Forest",
  accent: "#2f7d5b",
  radiusScale: 0.75,
  colors: { dark: { background: "#161816" } },
})
```

Pass it to `ThemeProvider`. The provider also stores the mode, density, contrast and motion preferences in `localStorage`, or in the `storage` you pass:

```tsx
<ThemeProvider theme={theme} defaultMode="system" defaultDensity="compact">
```

`useTheme()` returns the current values and setters. `resolved` holds plain values for canvas or native windows, which cannot read CSS variables.

## Static CSS

Without the provider, generate a stylesheet and set `dark`, `data-density`, `data-contrast` and `data-motion` on the root element yourself:

```bash
kaiwen theme export theme.json --to css --out src/theme.css
```

Other targets are `tailwind`, `native`, `native-css`, `typescript` and `json`.

## Checking a theme

`kaiwen theme validate theme.json` reports broken values as errors and weak contrast as warnings. Text pairs need 4.5:1, borders of controls and large marks 3:1. Theme Studio on the documentation site does the same while you edit.

## Compatibility

Color names shared with shadcn/ui keep their meaning, so components from other registries follow the theme. Kaiwen adds surfaces, `brand`, status, audio and editor colors.
