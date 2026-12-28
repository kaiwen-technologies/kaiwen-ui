# @kaiwen-ui/templates

Complete pages, blocks and layouts for web and desktop apps: chat, settings, admin, sign-in, audio, workspaces and more. Built from Kaiwen UI components and loaded on demand.

## Install

```bash
npm install @kaiwen-ui/templates @kaiwen-ui/desktop @kaiwen-ui/web @kaiwen-ui/core lucide-react
```

```css
@import "tailwindcss";
@import "@kaiwen-ui/web/styles.css";
@source "../node_modules/@kaiwen-ui/desktop/dist";
@source "../node_modules/@kaiwen-ui/templates/dist";
```

## Use

```tsx
import * as React from "react"
import { getTemplate } from "@kaiwen-ui/templates"

const Page = React.lazy(getTemplate("ai-chat")!.load)
```

The pages show example data until you connect your own. To edit a page freely, copy its source instead of installing the package; the registry guide in the documentation shows how.

## Links

- [Getting started](https://ui.kaiwen.com.tr/docs/getting-started)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
