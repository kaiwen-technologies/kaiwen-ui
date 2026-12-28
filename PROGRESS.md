# Progress

State of the first version, 27 December 2026. Branch `main`.

## Done

| Work package                                                                            | State                                           |
| --------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Tokens, themes, density, localization                                                   | Done                                            |
| Web components from shadcn/ui and ElevenLabs UI, plus own AI, audio and data components | Done, see [coverage](docs/upstream/coverage.md) |
| Desktop: windows, panels, trees, shortcuts, Tauri and Electron adapters                 | Done                                            |
| React Native components, layouts and screens                                            | Done, not run on a device                       |
| 71 blocks, 29 layouts, 178 web pages, 21 mobile screens                                 | Done                                            |
| Semantic registry, actions, inspector                                                   | Done                                            |
| Design linter, CLI, MCP server, source registry, starters                               | Done                                            |
| Documentation site, Theme Studio, Performance Lab                                       | Done                                            |
| Storybook for web and React Native                                                      | Done                                            |
| CI, release files                                                                       | Written, not run on GitHub yet                  |

## Checks

Run on Windows 11 with Node 22.16 on 27 December 2026, on the state this file was committed with.

| Check                                                                                                      | Result                                     |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Types (16 projects), ESLint without warnings, Prettier, generated files                                    | Pass                                       |
| Unit and component tests (Vitest)                                                                          | 728 of 728                                 |
| React Native tests (Jest)                                                                                  | 35 of 35                                   |
| Every web page and example, 21 mobile screens in Chromium: errors, axe in light and dark, width of a phone | 485 of 485                                 |
| Site, Theme Studio, Performance Lab                                                                        | 26 of 26                                   |
| Web Storybook: every item once, plus state and keyboard stories, with axe                                  | 581 of 581                                 |
| React Native Storybook, web build                                                                          | 115 of 115 stories open                    |
| Visual comparison of two drawings of the same state                                                        | 926 of 926 equal                           |
| Starters from packed files: install, types, lint, doctor, build                                            | web, Tauri, Electron, Expo                 |
| Source registry with the shadcn CLI in empty projects                                                      | web single, all page families, mobile      |
| Bundle sizes                                                                                               | 367 imports, none past its limit           |
| Upstream                                                                                                   | No differences, no item without a decision |

The axe rule `label-content-name-mismatch` is experimental and turned off, and `aria-hidden-focus` is off in two stories with an open menu.

## Known gaps

- **No npm release.** It needs the owner's approval, see [docs/release.md](docs/release.md).
- **Mobile was not run on a phone or in an emulator.** Unit tests run in Jest, the web build of every screen and story runs in Chromium, and the Android bundle builds. Touch behavior, native fonts, VoiceOver and TalkBack are untested. iOS was not built, which needs macOS.
- **Desktop was run on Windows only.** The Electron starter opened in a real window and the Tauri starter was built and started. Installers and signing were not tested.
- **Chromium only.** Firefox and Safari were not tested.
- **Accessibility was checked by rules and keyboard tests**, not by people who use assistive technology.
- **Speech, AI and window services in the pages are simulated** and marked as example data. Each has an adapter interface for a real service.
- **The Obsidian reference image was not available**, so the look follows the written description.
- **Guides are in English only.** Interface text exists in English and Turkish.
- The starters were tested with pnpm. npm, yarn and bun are offered but were not run.

## Next

1. Allow Pages in the organization (Settings, Member privileges, Pages creation), then choose "GitHub Actions" as the source in the settings of the repository. The organization blocks it now, so `pages.yml` fails and the README links do not work until then. After that, each merge to `main` publishes the site.
2. Read the first CI run and fix what differs on Linux.
3. Run the Expo playground on an iOS and an Android device.
4. Decide on the first npm release.
