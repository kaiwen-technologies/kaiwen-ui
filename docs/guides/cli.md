---
order: 14
title: Command line
description: Find components, create projects and check them.
---

```bash
npx @kaiwen/ui-cli --help
```

After installing `@kaiwen/ui-cli` in a project the command is `kaiwen`.

| Command                                     | Result                           |
| ------------------------------------------- | -------------------------------- |
| `kaiwen search components "audio recorder"` | Ranked matches                   |
| `kaiwen info button`                        | Props, example, install commands |
| `kaiwen list templates --category audio`    | Library contents                 |
| `kaiwen create my-app`                      | New project                      |
| `kaiwen lint --fix`                         | Design rules                     |
| `kaiwen theme validate theme.json`          | Errors and contrast              |
| `kaiwen semantic inspect tree.json`         | Snapshot as a tree               |
| `kaiwen benchmark --baseline base.json`     | Timings and regressions          |
| `kaiwen doctor`                             | Setup problems                   |
| `kaiwen mcp init`                           | MCP entry for the editor         |

`--format json` works everywhere. Exit codes: 0 success, 1 findings, 2 wrong usage.

The CLI works on files only and never connects to a running app. Components are copied with the shadcn CLI, see the registry guide.
