<img src="apps/docs/public/icon.svg" alt="" width="56" height="56">

# Kaiwen UI

A compact, content-first design system for web, desktop and mobile apps. One set of tokens drives React components for the browser, Tauri and Electron, and React Native components for iOS and Android.

[Documentation](https://ui.kaiwen.com.tr) · [Components](https://ui.kaiwen.com.tr/components) · [Templates](https://ui.kaiwen.com.tr/templates) · [Theme Studio](https://ui.kaiwen.com.tr/studio) · [Storybook](https://ui.kaiwen.com.tr/storybook/)

> **Status: beta.** Details of the API may still change between minor versions.

## What is in it

|            | Web and desktop | Mobile |
| ---------- | --------------- | ------ |
| Components | 198             | 66     |
| Blocks     | 71              |        |
| Layouts    | 29              | 10     |
| Full pages | 178             | 21     |

- **Three densities** (compact, comfortable, touch), light, dark and high contrast, reduced motion.
- **English and Turkish** as originals, any other language as data, right-to-left layouts.
- **AI, agent and voice components** that work with any provider.
- **Window chrome, dock panels, trees and shortcuts** for Tauri and Electron.
- **Optional tools**: a registry that describes the running interface to agents and tests, an inspector, a design linter, a CLI and an MCP server.

```tsx
import { Button } from "@kaiwen-ui/web"
import { PromptComposer } from "@kaiwen-ui/web/ai"

export const Ask = () => <PromptComposer onSubmit={(text) => console.log(text)} />
```

## Packages

| Package                                         | Contents                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| `@kaiwen-ui/web`                                | Web components, with `/ai`, `/audio`, `/chart` and other entry points   |
| `@kaiwen-ui/native`                             | React Native components, layouts and screens                            |
| `@kaiwen-ui/desktop`                            | Windows, panels, trees, tabs, shortcuts                                 |
| `@kaiwen-ui/templates`                          | Pages, blocks and layouts                                               |
| `@kaiwen-ui/tokens`, `@kaiwen-ui/core`          | Tokens and themes; localization and shared types                        |
| `@kaiwen-ui/semantic`, `@kaiwen-ui/inspector`   | Optional description of the running interface, and its developer panels |
| `kaiwen-ui`, `@kaiwen-ui/mcp`                   | Command line and MCP server                                             |
| `@kaiwen-ui/design-lint`, `@kaiwen-ui/manifest` | ESLint rules; machine-readable catalog                                  |

## Start

A new project:

```bash
npx kaiwen-ui create my-app --platform web --starter workspace
```

Platforms are `web`, `tauri`, `electron` and `expo`. The [starters guide](docs/guides/starters.md) lists the presets.

An existing project with React 19 and Tailwind CSS 4:

```bash
npm install @kaiwen-ui/web @kaiwen-ui/core lucide-react
```

[Getting started](https://ui.kaiwen.com.tr/docs/getting-started) shows the rest. Components can also be copied as source with the shadcn CLI, see the [registry guide](docs/guides/registry.md).

## Work on the library

You need Node 22.12 or newer and pnpm 11. Run `pnpm install` and `pnpm generate` first.

```bash
pnpm --filter @kaiwen-ui/docs dev      # documentation, http://localhost:5180
pnpm storybook                      # web Storybook, http://localhost:5190
pnpm --filter @kaiwen-ui/mobile-playground start      # Expo playground
pnpm --filter @kaiwen-ui/mobile-playground storybook  # Storybook on a device
```

| Command                                                           | Purpose                                                            |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`          | Everyday checks                                                    |
| `pnpm site && pnpm test:e2e`                                      | Site, templates and examples in Chromium with accessibility checks |
| `pnpm --filter @kaiwen-ui/storybook build && pnpm test:storybook` | Every story, with keyboard steps                                   |
| `pnpm generate`, `pnpm registry`                                  | Token files, catalog, source registry                              |
| `pnpm bundle --check`, `pnpm benchmark`                           | Bundle sizes, timings                                              |
| `pnpm upstream:check`                                             | Changes in the projects this library adapts                        |

[Architecture](docs/architecture/overview.md) · [Design principles](DESIGN_PRINCIPLES.md) · [Performance](docs/performance/README.md) · [Upstream coverage](docs/upstream/coverage.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md)

## Supported versions

React 19 and Tailwind CSS 4, tested with TypeScript 6.0. React Native 0.88 with Expo 58 and Uniwind. Tauri 2 and Electron 45. Current versions of Chrome, Edge, Firefox and Safari; the automated tests run in Chromium.

## Sources and license

MIT. Many components are adapted from [shadcn/ui](https://github.com/shadcn-ui/ui), [ElevenLabs UI](https://github.com/elevenlabs/ui) and [React Native Reusables](https://github.com/founded-labs/react-native-reusables), all MIT. See [third-party notices](THIRD_PARTY_NOTICES.md). Kaiwen Technologies is not affiliated with those projects.
