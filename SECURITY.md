# Security

Please do not open a public issue for a vulnerability. Use [private vulnerability reporting](https://github.com/kaiwen-technologies/kaiwen-ui/security/advisories/new) on GitHub instead. Include the version, the steps to reproduce, and the impact.

Only the latest version receives fixes until 1.0.

## What to look for

- Theme import: values must never escape into CSS.
- Semantic registry and runtime bridge: private content must stay out, and a caller must not gain a permission the app did not give.
- CLI and MCP server: the MCP server only reads the catalog, and the CLI writes only inside the target folder.
- Registry: files must come from this repository.
