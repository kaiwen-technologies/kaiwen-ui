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

VALIDATION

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

1. Push and enable GitHub Pages with "GitHub Actions" as the source. The README links work after that.
2. Read the first CI run and fix what differs on Linux.
3. Run the Expo playground on an iOS and an Android device.
4. Decide on the first npm release.
