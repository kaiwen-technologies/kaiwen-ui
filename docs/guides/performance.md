---
order: 16
title: Performance
description: How to measure, compare and keep bundles small.
---

The Performance Lab on the documentation site runs benchmarks in your browser with real components. `kaiwen benchmark` runs the registry and server rendering suites in a terminal.

Every report contains the version, environment, mode, sample count, warm-up, median, p75, p95 and known limits. Compare runs only from the same machine and mode:

```bash
kaiwen benchmark --out base.json
kaiwen benchmark --baseline base.json --threshold 0.25
```

A case counts as slower only when the median passes the threshold and the difference is larger than the noise of both runs.

## Bundle size

- Import from the entry you need. `@kaiwen-ui/web` does not pull in charts, syntax highlighting, forms or 3D.
- Import the parts of a chart, such as `BarChart` and `XAxis`, from `@kaiwen-ui/web/chart` and not from `recharts`. A second installed copy of `recharts` does not learn the size of the container, and the chart stays empty.
- Load `@kaiwen-ui/web/orb`, `/highlight`, `/chart` and `/response` lazily.
- `getTemplate(id).load` loads one page family at a time.
- `pnpm bundle` in the repository measures raw, minified and compressed sizes per component.

## Long content

`DataTable` with `virtualHeight` and `VirtualTree` render only the rows in view. Use them, or a list library, above a few hundred rows. Give rows a stable id and keep row renderers cheap.
