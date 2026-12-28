# @kaiwen-ui/mcp

An MCP server that lets coding assistants such as Claude, Cursor and VS Code read Kaiwen UI: components, props, examples, guides and tokens.

## Set up

```bash
npx kaiwen-ui mcp init --client claude
```

`cursor` and `vscode` work too. By hand:

```json
{ "mcpServers": { "kaiwen-ui": { "command": "npx", "args": ["-y", "@kaiwen-ui/mcp"] } } }
```

## Tools

| Tool             | Returns                                                   |
| ---------------- | --------------------------------------------------------- |
| `search`, `list` | Components, blocks, layouts, templates, hooks             |
| `get_item`       | Props, variants, example, accessibility, install commands |
| `get_guide`      | The guides                                                |
| `get_tokens`     | Token values                                              |
| `validate_theme` | Theme problems and exports                                |
| `list_starters`  | Presets and commands                                      |
| `get_coverage`   | Upstream coverage                                         |

The server is read-only. It answers from data inside the package and has no access to files, the network or a shell.

## Links

- [MCP server guide](https://ui.kaiwen.com.tr/docs/mcp)
- [Components](https://ui.kaiwen.com.tr/components) and [templates](https://ui.kaiwen.com.tr/templates), with live examples
- [Source code](https://github.com/kaiwen-technologies/kaiwen-ui), [changelog](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/CHANGELOG.md) and [issues](https://github.com/kaiwen-technologies/kaiwen-ui/issues)

MIT licensed. Adapted code is listed in the [third-party notices](https://github.com/kaiwen-technologies/kaiwen-ui/blob/main/THIRD_PARTY_NOTICES.md).
