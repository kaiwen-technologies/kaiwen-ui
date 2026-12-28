# @kaiwen-ui/tokens

Colors, sizes, type and motion of Kaiwen UI as data, with a theme engine and exports for CSS, Tailwind and React Native.

## Install

```bash
npm install @kaiwen-ui/tokens
```

## Use

```ts
import { defineTheme, resolveTheme } from "@kaiwen-ui/tokens"

const theme = defineTheme({ name: "Forest", accent: "#2f7d5b", radiusScale: 0.75 })
const { colors } = resolveTheme(theme, { mode: "dark", density: "compact" })
```

Design a theme in the browser with [Theme Studio](https://ui.kaiwen.com.tr/studio), or export one from the terminal:

```bash
npx kaiwen-ui theme export theme.json --to css --out src/theme.css
```

## Links

- [Theming guide](https://ui.kaiwen.com.tr/docs/theming)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
