# Architecture

A pnpm workspace. Packages are published separately and share one version.

## Packages

```text
tokens ── core ── web (@kaiwen-ui/web) ── desktop ── templates
   │        └──── native
   └── semantic ── inspector
manifest ── cli, mcp          design-lint
```

`tokens` is the only place that holds design values. CSS variables, the Tailwind theme, the React Native theme and TypeScript output are generated from it. `core` has localization, the storage contract and shared types, with no DOM or React Native code. `web` and `native` implement the same concepts with the same names and variants, but share no component code: Radix and CSS on one side, RN Primitives and Uniwind on the other.

`desktop` adds window chrome, docking, trees and shortcuts. It talks to the window through a `WindowAdapter`, so Tauri and Electron are optional imports and a browser gets a simulated window.

`semantic` and `inspector` are optional. Components report to the semantic registry only below a `SemanticUIProvider`; without one the hooks return early.

## Generated files

| File                                 | Source                            | Command         |
| ------------------------------------ | --------------------------------- | --------------- |
| `tokens.generated.css`, native theme | `packages/tokens/src/tokens.ts`   | `pnpm generate` |
| `packages/manifest/src/generated/*`  | Package sources, examples, guides | `pnpm generate` |
| `packages/examples/src/generated.ts` | Example exports                   | `pnpm generate` |
| `registry/*.json`                    | Package sources and manifest      | `pnpm registry` |

The manifest is read from the TypeScript sources: exports, props, variants, dependencies and tokens. The site, the CLI, the MCP server and the source registry all read the manifest, so they cannot disagree with the code. `pnpm generate:check` fails when it is out of date.

## Sources and builds

Inside the workspace, packages resolve to their TypeScript sources through the `source` export condition. Published packages contain `dist` from plain `tsc`: one file per module, so bundlers can drop what is not used.

## Examples

Each component has one example in `packages/examples`. The site, Storybook, the accessibility tests and the manifest use that same file. `stage.tsx` says how much room an example gets.

Further examples of a component are exports such as `Button_Sizes` in `variants.tsx`. The comment above one is its title in English and Turkish.

## Decisions

See [docs/decisions](https://github.com/kaiwen-technologies/kaiwen-ui/tree/main/docs/decisions).
