# @kaiwen-ui/manifest

The catalog of Kaiwen UI as data: every component, block, layout, page, hook and guide with props, variants, examples and accessibility notes. The website, the command line and the MCP server read it.

## Install

```bash
npm install @kaiwen-ui/manifest
```

## Use

```ts
import { getItem, searchItems } from "@kaiwen-ui/manifest"

searchItems("file tree").map((item) => item.id)
getItem("button")?.props
```

To let a coding assistant use the catalog, install [`@kaiwen-ui/mcp`](https://www.npmjs.com/package/@kaiwen-ui/mcp) instead.

## Links

- [MCP server guide](https://ui.kaiwen.com.tr/docs/mcp)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
