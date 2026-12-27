---
order: 10
title: Semantic UI
description: Give tools a readable description of the running interface.
---

The semantic registry is an optional, in-memory description of pages, controls and actions. Test tools, voice control, assistants and the inspector can use it instead of guessing from the DOM. It is off until you add the provider.

```tsx
import { SemanticUIProvider, SemanticPage, useSemanticAction } from "@kaiwen/ui-semantic"

;<SemanticUIProvider enabled={import.meta.env.DEV}>
  <SemanticPage id="page.document" title="Document">
    <Editor />
  </SemanticPage>
</SemanticUIProvider>
```

```tsx
useSemanticAction({
  id: "document.save",
  label: "Save document",
  effect: "write",
  exposed: true,
  execute: () => save(),
})
```

## Rules

- Ids are stable and yours: `document.save`, not a generated value. Several mounted copies may share an id; `instanceId` tells them apart.
- Several React roots can share one store. Give each `createRoot` its own `identifierPrefix`, because React numbers instances per root.
- Metadata is plain JSON. Keys that look private, such as `password`, `token` or `value`, are dropped. Field contents, message text and audio are never collected.
- `getApplicationTree()` contains registered pages even when they are closed. `getRuntimeTree()` contains what is mounted now.

## Actions

`store.execute(id, params, { source })` checks, in this order: existence, availability, permissions, parameters, `authorize` and confirmation. Automation and external callers only see actions with `exposed: true`. Destructive actions ask through `confirm`; without a `confirm` function they are refused.

## Runtime bridge

`createRuntimeBridge(store, options)` lets one outside client talk to the running app over a transport you choose. Nothing is granted by default:

```ts
const bridge = createRuntimeBridge(store, {
  capabilities: ["application-tree", "actions", "execute"],
  authorize: (credentials) => credentials === sessionToken,
  scope: { actionIds: ["document.save"] },
  rateLimit: 30,
  onAudit: (entry) => log(entry),
})
socket.onmessage = async (e) => socket.send(JSON.stringify(await bridge.handle(JSON.parse(e.data), token)))
```

A client starts with `hello` and gets the granted capabilities. Requests outside them are refused. `close()` cancels running actions. The bridge has no file, shell or DOM access, and it cannot skip the checks above. The Kaiwen MCP server does not connect to it.

## Cost

Without the provider, components skip registration. The Performance Lab measures both states.
