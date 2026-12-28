# Measured performance

Numbers from one laptop, so that a change can be compared with an earlier state. They say nothing about other devices. [windows-x64.json](windows-x64.json) has all values, the number of samples and the spread.

- 27 December 2026, version 0.1.0, production build
- Chromium 161 headless, 1280 × 800, Windows 11
- Intel Core i5-12450H, 12 threads, 16 GB
- 5 warm-up runs, 15 samples, median. Each time includes React work and layout, not painting.

| Case                                   | Median  |
| -------------------------------------- | ------- |
| Mount 100 buttons                      | 5.4 ms  |
| Update one text input                  | 0.2 ms  |
| Switch the theme with 200 components   | 20.4 ms |
| Switch the density with 200 components | 8.7 ms  |
| Resize a dock panel, one step          | 2.9 ms  |
| Open or close a dialog                 | 9.1 ms  |
| Mount a workspace page                 | 5.3 ms  |
| Virtual tree with 10,000 items         | 9.4 ms  |
| Virtual table with 10,000 rows         | 30.3 ms |
| Redraw a waveform with 1,000 bars      | 0.4 ms  |
| 1,000 semantic nodes, registry off     | 8.7 ms  |
| 1,000 semantic nodes, registry on      | 11.9 ms |

Panel animation: 90 frames, median 16.7 ms, none dropped.

A tree with 1,000 items and no virtualization needs 140 ms. Use `virtual` from a few hundred items on.

## Bundle size

`pnpm bundle` measures every entry point with esbuild, minified, without React. One button costs 12 kB gzip including styles logic; the full `@kaiwen-ui/web` entry is 305 kB if nothing is dropped. The orb loads three.js (253 kB) and `response` loads a Markdown renderer (192 kB): both are separate entry points and should be loaded on demand.

## Repeat it

```bash
pnpm site
pnpm benchmark --sizes 100,1000,10000 --samples 15 --out result.json
pnpm benchmark --sizes 100,1000,10000 --samples 15 --baseline docs/performance/windows-x64.json
```

Close other programs first. A comparison is only useful on the same machine.

## Not measured

React Native on a device, Safari and Firefox, memory use, and the time a real microphone or speech service adds.
