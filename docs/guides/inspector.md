---
order: 11
title: Inspector
description: Look at pages, components, tokens and events while you develop.
---

```tsx
const Inspector = React.lazy(() => import("@kaiwen-ui/inspector").then((m) => ({ default: m.Inspector })))
```

Load it lazily and only in development, so production bundles do not contain it. The tabs show the application tree, mounted components, actions, events, tokens, accessibility findings, design findings and render timings. The first four need the semantic provider.

Running actions from the inspector is off. `allowActions` turns it on and still uses the permission and confirmation checks of the store.

The export button saves a snapshot. Read it in a terminal with `kaiwen semantic inspect kaiwen-snapshot.json`.
