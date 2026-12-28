// Runs the Performance Lab of the built site in headless Chromium and writes a report.
// pnpm benchmark [--suites component,layout,data,audio,semantic] [--sizes 100,1000] [--samples 20] [--out file] [--baseline file] [--threshold 0.5]
import { spawn } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { cpus, totalmem } from "node:os"
import { parseArgs } from "node:util"
import { chromium } from "@playwright/test"
import { compareReports, type BenchmarkReport } from "../packages/cli/src/bench/stats.ts"

const { values } = parseArgs({
  options: {
    suites: { type: "string", default: "component,layout,data,audio,semantic" },
    sizes: { type: "string", default: "100,1000" },
    samples: { type: "string", default: "20" },
    out: { type: "string" },
    baseline: { type: "string" },
    threshold: { type: "string", default: "0.5" },
  },
})
type Report = BenchmarkReport & {
  frames?: { motion: string; frames: number; median: number; p95: number; slow: number }[]
}

const server = spawn(process.execPath, ["scripts/serve.mjs", "apps/docs/dist", "4103"], {
  stdio: ["ignore", "pipe", "inherit"],
})
await new Promise((ready) => server.stdout.once("data", ready))
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await page.goto("http://localhost:4103/performance")
  await page.waitForFunction(() => !!(window as unknown as { kaiwenLab?: object }).kaiwenLab)
  const report = (await page.evaluate(
    (options) =>
      (window as unknown as { kaiwenLab: { run: (o: object) => Promise<unknown> } }).kaiwenLab.run(options),
    {
      suites: values.suites.split(","),
      sizes: values.sizes.split(",").map(Number),
      samples: Number(values.samples),
      frames: true,
    },
  )) as Report
  report.environment.hardware = `${cpus()[0]?.model.trim()}, ${cpus().length} threads, ${Math.round(totalmem() / 2 ** 30)} GB`
  console.log(`${report.environment.runtime}\n${report.environment.hardware}\n`)
  for (const r of report.results)
    console.log(
      `${r.id.padEnd(52)} median ${r.median.toFixed(3).padStart(9)} ms   p95 ${r.p95.toFixed(3).padStart(9)} ms`,
    )
  for (const f of report.frames ?? []) console.log(`frames, ${f.motion} motion: ${JSON.stringify(f)}`)
  if (values.out) writeFileSync(values.out, `${JSON.stringify(report, null, 2)}\n`)
  if (values.baseline) {
    const slower = compareReports(
      JSON.parse(readFileSync(values.baseline, "utf8")) as BenchmarkReport,
      report,
      Number(values.threshold),
    ).filter((c) => c.verdict === "slower")
    for (const c of slower) console.log(`slower: ${c.id} ${c.before.toFixed(3)} -> ${c.after.toFixed(3)} ms`)
    if (slower.length) process.exitCode = 1
  }
} finally {
  await browser.close()
  server.kill()
}
