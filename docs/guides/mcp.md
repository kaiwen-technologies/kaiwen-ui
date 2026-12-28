---
order: 15
title: MCP server
description: Let coding assistants read the library.
---

```bash
kaiwen mcp init --client claude
```

This writes the server to `.mcp.json`. `cursor` and `vscode` use their own files. By hand:

```json
{ "mcpServers": { "kaiwen-ui": { "command": "npx", "args": ["-y", "@kaiwen/ui-mcp"] } } }
```

| Tool             | Returns                                                   |
| ---------------- | --------------------------------------------------------- |
| `search`, `list` | Components, blocks, layouts, templates, hooks             |
| `get_item`       | Props, variants, example, accessibility, install commands |
| `get_guide`      | These guides                                              |
| `get_tokens`     | Token values                                              |
| `validate_theme` | Theme problems and exports                                |
| `list_starters`  | Presets and commands                                      |
| `get_coverage`   | Upstream coverage                                         |

The guides are also resources under `kaiwen://guides/`.

The server is read-only. It answers from data inside its package and has no file, network or shell access. It cannot see your app; that needs the runtime bridge described in the semantic guide, which each application has to create itself.
