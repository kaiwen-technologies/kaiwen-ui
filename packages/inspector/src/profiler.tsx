"use client"

import * as React from "react"

export interface CommitStats {
  commits: number
  last: number
  max: number
}
/** Collects commit timings for the inspector's performance panel without re-rendering the measured tree. */
export function createProfiler() {
  let stats: CommitStats = { commits: 0, last: 0, max: 0 }
  return {
    get: () => stats,
    reset: () => {
      stats = { commits: 0, last: 0, max: 0 }
    },
    record: (ms: number) => {
      stats = { commits: stats.commits + 1, last: ms, max: Math.max(stats.max, ms) }
    },
  }
}
export type InspectorProfiler = ReturnType<typeof createProfiler>

/** Timings are reported only by React builds with profiling enabled, which includes development builds. */
export function ProfiledTree({
  profiler,
  children,
}: {
  profiler: InspectorProfiler
  children: React.ReactNode
}) {
  return (
    <React.Profiler id="kaiwen" onRender={(_id, _phase, actual) => profiler.record(actual)}>
      {children}
    </React.Profiler>
  )
}
