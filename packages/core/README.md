# @kaiwen-ui/core

The shared base of Kaiwen UI: translations, number and date formats, writing direction and storage. It contains no DOM or React Native code, so web and mobile use the same package.

## Install

```bash
npm install @kaiwen-ui/core
```

## Use

```tsx
import { LocaleProvider, useT } from "@kaiwen-ui/core"

const messages = {
  en: { "files.count": "{count, plural, one {# file} other {# files}}" },
  tr: { "files.count": "{count} dosya" },
}

const Files = () => <p>{useT()("files.count", { count: 3 })}</p>

export const App = () => (
  <LocaleProvider messages={messages}>
    <Files />
  </LocaleProvider>
)
```

English and Turkish are built in for everything the components say themselves. Any other language is added as data.

## Links

- [Localization guide](https://ui.kaiwen.com.tr/docs/localization)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
