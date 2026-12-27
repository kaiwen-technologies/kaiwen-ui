/** Benchmark engine shared by the CLI and the Performance Lab. Runs in Node and in browsers. */
export const BENCHMARK_VERSION = 1

export interface BenchmarkCase {
  id: string
  suite: string
  /** Prepares one sample. Its time is not measured. */
  setup?: () => void | Promise<void>
  run: () => unknown
  teardown?: () => void | Promise<void>
  /** Calls per sample. Raise it for work that is shorter than the timer resolution. */
  iterations?: number
  samples?: number
}
export interface BenchmarkResult {
  id: string
  suite: string
  samples: number
  iterations: number
  median: number
  p75: number
  p95: number
  min: number
  max: number
  /** Median absolute deviation. */ mad: number
}
export interface BenchmarkEnvironment {
  library: string
  platform: "node" | "browser" | "native"
  runtime: string
  os?: string
  hardware?: string
  mode: "production" | "development"
}
export interface BenchmarkReport {
  benchmarkVersion: number
  date: string
  environment: BenchmarkEnvironment
  warmup: string
  unit: "ms"
  results: BenchmarkResult[]
  limitations: string[]
}

const quantile = (sorted: readonly number[], q: number) => {
  const at = (sorted.length - 1) * q
  const low = Math.floor(at)
  return sorted[low]! + (sorted[Math.min(low + 1, sorted.length - 1)]! - sorted[low]!) * (at - low)
}
export function summarize(times: readonly number[]) {
  if (!times.length) throw new Error("No samples")
  const sorted = [...times].sort((a, b) => a - b)
  const median = quantile(sorted, 0.5)
  return {
    median,
    p75: quantile(sorted, 0.75),
    p95: quantile(sorted, 0.95),
    min: sorted[0]!,
    max: sorted.at(-1)!,
    mad: quantile(
      sorted.map((t) => Math.abs(t - median)).sort((a, b) => a - b),
      0.5,
    ),
  }
}
export const WARMUP = 5
export async function runCase(
  c: BenchmarkCase,
  defaults: { samples?: number } = {},
): Promise<BenchmarkResult> {
  const samples = c.samples ?? defaults.samples ?? 30
  const iterations = c.iterations ?? 1
  const times: number[] = []
  for (let i = -WARMUP; i < samples; i++) {
    await c.setup?.()
    const start = performance.now()
    for (let n = 0; n < iterations; n++) {
      const r = c.run()
      if (r instanceof Promise) await r
    }
    const time = (performance.now() - start) / iterations
    await c.teardown?.()
    if (i >= 0) times.push(time)
  }
  return { id: c.id, suite: c.suite, samples, iterations, ...summarize(times) }
}
export async function runCases(
  cases: readonly BenchmarkCase[],
  environment: BenchmarkEnvironment,
  options: {
    samples?: number
    limitations?: string[]
    onResult?: (r: BenchmarkResult, done: number, total: number) => void
    signal?: AbortSignal
  } = {},
): Promise<BenchmarkReport> {
  const results: BenchmarkResult[] = []
  for (const c of cases) {
    options.signal?.throwIfAborted()
    const r = await runCase(c, options)
    results.push(r)
    options.onResult?.(r, results.length, cases.length)
  }
  return {
    benchmarkVersion: BENCHMARK_VERSION,
    date: new Date().toISOString(),
    environment,
    warmup: `${WARMUP} unmeasured samples per case`,
    unit: "ms",
    results,
    limitations: options.limitations ?? [],
  }
}
export interface Comparison {
  id: string
  before: number
  after: number
  change: number
  verdict: "same" | "faster" | "slower"
}
/**
 * Compares medians. A change counts only when it passes the threshold and also exceeds the noise of both runs,
 * so one unlucky sample does not fail a build.
 */
export function compareReports(
  baseline: BenchmarkReport,
  current: BenchmarkReport,
  threshold = 0.25,
): Comparison[] {
  if (baseline.benchmarkVersion !== current.benchmarkVersion)
    throw new Error("The reports come from different benchmark versions.")
  if (
    baseline.environment.mode !== current.environment.mode ||
    baseline.environment.platform !== current.environment.platform
  )
    throw new Error("Development and production, or different platforms, cannot be compared.")
  return current.results.flatMap((after) => {
    const before = baseline.results.find((r) => r.id === after.id)
    if (!before) return []
    const difference = after.median - before.median
    const change = before.median ? difference / before.median : 0
    const real =
      Math.abs(change) > threshold && Math.abs(difference) > 3 * Math.max(before.mad, after.mad, 0.0005)
    return [
      {
        id: after.id,
        before: before.median,
        after: after.median,
        change,
        verdict: real ? (change > 0 ? ("slower" as const) : ("faster" as const)) : ("same" as const),
      },
    ]
  })
}
