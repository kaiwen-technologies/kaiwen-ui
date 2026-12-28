---
order: 12
title: Design linter
description: ESLint rules for tokens, accessibility, translation and semantics.
---

```bash
kaiwen lint
```

or in `eslint.config.js`:

```js
import { preset } from "@kaiwen/ui-design-lint"

export default [preset("web"), preset("semantic")]
```

| Preset                     | For                                                             |
| -------------------------- | --------------------------------------------------------------- |
| `recommended`              | Visual rules as warnings, accessibility as errors               |
| `strict`                   | Everything as an error, plus raw controls and untranslated text |
| `web`, `desktop`, `native` | `recommended` with the matching import rules                    |
| `semantic`                 | Ids, required data, actions and private metadata                |

## Settings

`preset(name, overrides, files)` takes rule settings, and `kaiwen.config.json` holds them for the CLI:

```json
{
  "preset": "web",
  "rules": { "no-hardcoded-strings": "warn" },
  "messages": { "en": "src/messages/en.json", "tr": "src/messages/tr.json" }
}
```

Explain an exception where it happens:

```tsx
{
  /* eslint-disable-next-line kaiwen/no-hardcoded-colors -- brand color of the payment provider */
}
```

`--fix` changes only what keeps its meaning: scale values, and physical to logical directions. `--format json` prints a report for CI, and the exit code is 1 when there are errors.

Handwritten CSS has a Stylelint config: `import { stylelint } from "@kaiwen/ui-design-lint"`.

The linter reads code. It cannot tell whether a layout is clear or a text is helpful, and class names built at run time are invisible to it.
