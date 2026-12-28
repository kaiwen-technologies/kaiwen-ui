# @kaiwen-ui/semantic

An optional registry that describes the running interface, its pages, controls and actions, to tests, assistants and tools. They no longer have to guess from the DOM.

## Install

```bash
npm install @kaiwen-ui/semantic
```

## Use

```tsx
import { SemanticPage, SemanticUIProvider, useSemanticAction } from "@kaiwen-ui/semantic"

function Editor({ save }: { save: () => void }) {
  useSemanticAction({
    id: "document.save",
    label: "Save document",
    effect: "write",
    exposed: true,
    execute: () => save(),
  })
  return null
}

export const App = () => (
  <SemanticUIProvider>
    <SemanticPage id="page.document" title="Document">
      <Editor save={() => {}} />
    </SemanticPage>
  </SemanticUIProvider>
)
```

## Privacy and permissions

- Field contents, message text and audio are never collected.
- Outside callers see only actions marked `exposed`.
- Every action passes the permission, authorization and confirmation checks of your app.

## Links

- [Semantic interface guide](https://ui.kaiwen.com.tr/docs/semantic)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
