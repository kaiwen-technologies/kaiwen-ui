# @kaiwen-ui/web

[![Kaiwen UI: one design system for web, desktop and mobile](https://ui.kaiwen.com.tr/og.png)](https://ui.kaiwen.com.tr)

React components for web apps and desktop webviews: forms, data, navigation, AI chat, voice and charts. Compact by default, with light, dark and high contrast themes, English and Turkish text, and right-to-left layouts.

## Install

React 19 and Tailwind CSS 4 are required.

```bash
npm install @kaiwen-ui/web @kaiwen-ui/core lucide-react
```

```css
@import "tailwindcss";
@import "@kaiwen-ui/web/styles.css";
```

## Use

```tsx
import { Button } from "@kaiwen-ui/web"
import { PromptComposer } from "@kaiwen-ui/web/ai"

export const Save = () => <Button>Save changes</Button>
export const Ask = () => <PromptComposer onSubmit={(text) => console.log(text)} />
```

Wrap the app in `LocaleProvider` and `ThemeProvider` to switch language, theme and density. The guide below has the code.

## Entry points

| Import                     | Content                                             |
| -------------------------- | --------------------------------------------------- |
| `@kaiwen-ui/web`           | Buttons, forms, dialogs, tables, menus and the rest |
| `@kaiwen-ui/web/ai`        | Chat, prompts, tools, agents and approvals          |
| `@kaiwen-ui/web/audio`     | Players, recorders, waveforms and transcripts       |
| `@kaiwen-ui/web/chart`     | Charts, built on Recharts                           |
| `@kaiwen-ui/web/form`      | React Hook Form bindings                            |
| `@kaiwen-ui/web/response`  | Streamed Markdown                                   |
| `@kaiwen-ui/web/highlight` | Code with syntax colors                             |
| `@kaiwen-ui/web/orb`       | An animated orb for voice activity                  |
| `@kaiwen-ui/web/theme`     | Theme provider                                      |

New project? `npx kaiwen-ui create my-app` sets all of this up.

## Links

- [Getting started](https://ui.kaiwen.com.tr/docs/getting-started)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
