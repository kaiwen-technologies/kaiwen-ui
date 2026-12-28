# Contributing

Thank you for helping. Open an issue before a large change, so we can agree on the direction first.

## Set up

You need Node 22.12 or newer and pnpm 11.

```bash
pnpm install
pnpm generate
pnpm --filter @kaiwen-ui/docs dev
```

The site runs on http://localhost:5180 and reads the package sources, so edits appear at once.

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

Mobile components have their own tests: `pnpm --filter @kaiwen-ui/native test`. CI runs all of these.

## Add or change a component

1. Write it in the package for its platform and export it from the index.
2. Add its description to `packages/manifest/meta.ts`, and the Turkish one to `packages/manifest/descriptions.tr.json`.
3. Add an example to `packages/examples` (or `apps/mobile/src/examples`). Tests, the site and Storybook use the same example.
4. Put user-visible text in the message catalog in English and Turkish.
5. Run `pnpm generate` and commit the generated files.

Use tokens instead of literal colors and sizes, logical properties (`ms-2`, not `ml-2`), and check the page with a keyboard. `pnpm lint` reports most mistakes. The [design principles](DESIGN_PRINCIPLES.md) describe the look.

## Adapted code

Only code with a compatible license can be added. Keep the source comment in the first line, and record the decision in `scripts/upstream/decisions.json`. `pnpm upstream:check` lists what changed upstream.

## Pull requests

Keep one topic per pull request. Add a line under "Unreleased" in the [changelog](CHANGELOG.md) when a published package changes. Describe what you tested, and include a screenshot for visual changes.

By contributing you agree that your work is released under the MIT license.
