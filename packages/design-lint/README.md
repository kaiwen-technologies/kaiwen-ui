# @kaiwen-ui/design-lint

ESLint rules that keep an interface consistent: tokens instead of literal colors, scale values, accessible names, logical directions and translated text.

## Install

```bash
npm install -D @kaiwen-ui/design-lint eslint
```

## Use

```js
// eslint.config.js
import { preset } from "@kaiwen-ui/design-lint"

export default [preset("web")]
```

| Preset                     | For                                                             |
| -------------------------- | --------------------------------------------------------------- |
| `recommended`              | Visual rules as warnings, accessibility as errors               |
| `strict`                   | Everything as an error, plus raw controls and untranslated text |
| `web`, `desktop`, `native` | `recommended` with the matching import rules                    |
| `semantic`                 | Ids, required data, actions and private metadata                |

Without an ESLint set-up, `npx kaiwen-ui lint` runs the same rules.

## Links

- [Design linter guide](https://ui.kaiwen.com.tr/docs/design-lint)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
