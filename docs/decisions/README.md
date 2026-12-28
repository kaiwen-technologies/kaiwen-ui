# Decisions

| #   | Decision                                                | Reason                                                                                                                       |
| --- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1   | Tokens are TypeScript, everything else is generated     | One source for web, native and tools. Style Dictionary would add a format without removing a step.                           |
| 2   | Web and native share contracts, not components          | React Native Web would weaken both: no real HTML semantics on the web, extra weight on phones.                               |
| 3   | shadcn/ui file layout and token names are kept          | Upstream updates stay readable as a diff, and registry items from other sources fit in.                                      |
| 4   | Uniwind instead of NativeWind                           | It supports Tailwind 4 and is the engine the upstream React Native registry uses.                                            |
| 5   | `tsc` output without a bundler                          | Tree shaking works per module, and `"use client"` lines stay where they are.                                                 |
| 6   | Registry styles are one file the consumer imports       | The CLI's `css` field reorders nested variants. A file arrives unchanged.                                                    |
| 7   | The semantic registry is a separate package             | Most apps do not need it, and nobody should pay for it by default.                                                           |
| 8   | The MCP server only reads the catalog                   | A documentation tool needs no access to a project or a shell.                                                                |
| 9   | Audio visualizers never open a microphone by themselves | Permission prompts follow a user's action. A stream can be passed in.                                                        |
| 10  | Packages are named `@kaiwen-ui/*`, the CLI `kaiwen-ui`  | The scope `@kaiwen` was taken on npm. Releases come from one GitHub workflow with trusted publishing, so no token is stored. |
