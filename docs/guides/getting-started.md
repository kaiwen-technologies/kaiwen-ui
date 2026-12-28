---
order: 1
title: Getting started
description: Install Kaiwen UI as packages or as source code.
---

Kaiwen UI needs React 19 and Tailwind CSS 4. Mobile projects need Expo or React Native with Uniwind.

> The packages are not on npm yet. Until the first release, build them from the repository with `pnpm pack:all` and install the tarballs.

## New project

```bash
npx @kaiwen/ui-cli create my-app --platform web --starter minimal
```

See the starters guide for desktop, mobile and the other presets.

## Existing web project

```bash
pnpm add @kaiwen/ui @kaiwen/ui-core lucide-react
```

Import the styles after Tailwind:

```css
@import "tailwindcss";
@import "@kaiwen/ui/styles.css";
```

Wrap the app once:

```tsx
import { LocaleProvider } from "@kaiwen/ui-core"
import { Toaster, TooltipProvider } from "@kaiwen/ui"
import { ThemeProvider, browserStorage } from "@kaiwen/ui/theme"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider storage={browserStorage}>
      <ThemeProvider storage={browserStorage}>
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </LocaleProvider>
  )
}
```

Then use components:

```tsx
import { Button } from "@kaiwen/ui"

export const Save = () => <Button>Save</Button>
```

## Packages

| Package                                                   | Content                                                                                                                 |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `@kaiwen/ui`                                              | Web components. Heavy ones have their own entry: `/audio`, `/ai`, `/chart`, `/form`, `/response`, `/highlight`, `/orb`. |
| `@kaiwen/ui-desktop`                                      | Window chrome, workspace, dock panels, trees, shortcuts, Tauri and Electron adapters                                    |
| `@kaiwen/ui-native`                                       | React Native components. `/templates` has layouts and screens.                                                          |
| `@kaiwen/ui-templates`                                    | Blocks, layouts and pages for web and desktop                                                                           |
| `@kaiwen/ui-core`                                         | Localization, storage contract, shared types                                                                            |
| `@kaiwen/ui-tokens`                                       | Tokens, theme resolution and exports                                                                                    |
| `@kaiwen/ui-semantic`                                     | Optional semantic and action registries                                                                                 |
| `@kaiwen/ui-inspector`                                    | Optional developer inspector                                                                                            |
| `@kaiwen/ui-design-lint`                                  | ESLint rules                                                                                                            |
| `@kaiwen/ui-cli`, `@kaiwen/ui-mcp`, `@kaiwen/ui-manifest` | Tools and the machine-readable catalog                                                                                  |

Desktop and template packages contain Tailwind classes. Tell Tailwind where they are:

```css
@source "../node_modules/@kaiwen/ui-desktop/dist";
@source "../node_modules/@kaiwen/ui-templates/dist";
```

`kaiwen doctor` checks all of this.
