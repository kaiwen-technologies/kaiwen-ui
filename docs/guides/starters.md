---
order: 13
title: Starters
description: Runnable projects for web, Tauri, Electron and Expo.
---

```bash
npx @kaiwen/ui-cli create my-app --platform tauri --starter workspace --semantic
```

| Starter                                               | Platforms                  |
| ----------------------------------------------------- | -------------------------- |
| `minimal`                                             | web, tauri, electron, expo |
| `workspace`, `editor`, `agents`, `developer`, `admin` | web, tauri, electron       |
| `ai-chat`, `audio`                                    | web, tauri, electron, expo |
| `mobile-productivity`                                 | expo                       |

Each project has navigation, a page with saved data, settings for theme and language, an error boundary, English and Turkish text, the design linter and a README. Starters share one source: a preset is a list of template pages. The pages show example data until you connect your own.

`--semantic` adds the semantic registry and the inspector for development. `--install` installs dependencies with `--pm npm`, `pnpm`, `yarn` or `bun`.

`--packages <folder>` uses packed tarballs instead of the npm registry. It is how the starters are tested before a release.

Tauri needs Rust. iOS builds need macOS and Xcode. Android builds need the Android SDK.
