# Kaiwen UI

[![Kaiwen UI: one design system for web, desktop and mobile](https://ui.kaiwen.com.tr/og.png)](https://ui.kaiwen.com.tr)

Kaiwen UI is a compact, content-first design system for web, desktop and mobile apps. This package is its command line: it creates projects, finds components and checks designs.

## Start a project

```bash
npx kaiwen-ui create my-app
```

Choose a platform and a starter:

```bash
npx kaiwen-ui create my-app --platform tauri --starter workspace --install
```

| Starter                                               | Platforms                  |
| ----------------------------------------------------- | -------------------------- |
| `minimal`                                             | web, tauri, electron, expo |
| `workspace`, `editor`, `agents`, `developer`, `admin` | web, tauri, electron       |
| `ai-chat`, `audio`                                    | web, tauri, electron, expo |
| `mobile-productivity`                                 | expo                       |

Each project has navigation, settings for theme and language, English and Turkish text and the design linter.

## Commands

Install it in a project with `npm install -D kaiwen-ui` and call it as `npx kaiwen`:

| Command                           | What it does                                          |
| --------------------------------- | ----------------------------------------------------- |
| `kaiwen search "file tree"`       | Finds components, blocks, layouts and pages           |
| `kaiwen info button`              | Shows props, variants, an example and accessibility   |
| `kaiwen lint`                     | Checks colors, spacing, accessible names and text     |
| `kaiwen doctor`                   | Checks the set-up of a project                        |
| `kaiwen mcp init --client claude` | Connects a coding assistant to the library            |
| `kaiwen theme export --to css`    | Writes a theme for CSS, Tailwind or React Native      |
| `kaiwen benchmark`                | Measures components and compares with an older report |

Every command accepts `--format json`.

## The components

The components are in [`@kaiwen-ui/web`](https://www.npmjs.com/package/@kaiwen-ui/web), [`@kaiwen-ui/desktop`](https://www.npmjs.com/package/@kaiwen-ui/desktop) and [`@kaiwen-ui/native`](https://www.npmjs.com/package/@kaiwen-ui/native).

## Links

- [Command line guide](https://ui.kaiwen.com.tr/docs/cli)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
