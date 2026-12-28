# @kaiwen-ui/inspector

Developer panels for apps built with Kaiwen UI: the application tree, actions, events, tokens, accessibility findings, design findings and render timings.

## Install

```bash
npm install -D @kaiwen-ui/inspector
```

## Use

Load it lazily and only in development, so production bundles do not contain it:

```tsx
import * as React from "react"

const Inspector = React.lazy(() => import("@kaiwen-ui/inspector").then((m) => ({ default: m.Inspector })))
```

The panels for the tree, components, actions and events need [`@kaiwen-ui/semantic`](https://www.npmjs.com/package/@kaiwen-ui/semantic).

## Links

- [Inspector guide](https://ui.kaiwen.com.tr/docs/inspector)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
