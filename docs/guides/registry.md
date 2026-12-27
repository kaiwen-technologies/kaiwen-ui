---
order: 8
title: Source registry
description: Copy components into your project with the shadcn CLI.
---

Every component, block, layout and page is also available as source through the shadcn CLI. There is no separate Kaiwen installer.

1. Run `npx shadcn@latest init` if the project has no `components.json`.
2. Add the namespace:

```json
{
  "registries": {
    "@kaiwen": "https://kaiwen-technologies.github.io/kaiwen-ui/r/{name}.json"
  }
}
```

3. Add items:

```bash
npx shadcn@latest add @kaiwen/button
npx shadcn@latest add @kaiwen/audio-recorder
npx shadcn@latest add @kaiwen/workspace-shell
npx shadcn@latest add @kaiwen/page-ai-chat
```

> The address works after the documentation site is deployed for the first time. Until then run `pnpm registry` in the repository and serve the `registry` folder.

An item brings the files and npm packages it needs. The first one also adds `components/kaiwen/styles.css` with the tokens. Import it once after Tailwind, and remove the default shadcn `:root` and `.dark` colors:

```css
@import "tailwindcss";
@import "./components/kaiwen/styles.css";
```

Files keep the folder structure `components/ui`, `components/audio`, `components/desktop`, `components/blocks`, and shared code goes to `lib/kaiwen`.

Page items such as `page-ai-chat` create one file in `components/app-pages` that points to its page family. Edit the family file to change the page.

## Package or source?

Use packages when you want updates. Use source when you want to change the components. Mixing both works, but themes and language settings then need both providers.
