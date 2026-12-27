"use client"

import type { PreferenceStorage } from "@kaiwen/ui-core"
import * as React from "react"

/** JSON state persisted through any PreferenceStorage. `validate` guards against stale or edited data. */
export function usePersistentState<T>(
  key: string,
  initial: T,
  storage?: PreferenceStorage,
  validate: (value: unknown) => value is T = (v): v is T => typeof v === typeof initial && v !== null,
) {
  const [value, setValue] = React.useState<T>(() => {
    try {
      const raw = storage?.get(key)
      const parsed: unknown = raw == null ? undefined : JSON.parse(raw)
      return parsed !== undefined && validate(parsed) ? parsed : initial
    } catch {
      return initial
    }
  })
  const skip = React.useRef(true)
  React.useEffect(() => {
    if (skip.current) {
      skip.current = false
      return
    }
    storage?.set(key, JSON.stringify(value))
  }, [key, value, storage])
  return [value, setValue] as const
}

export interface WorkspaceLayout {
  primaryOpen: boolean
  secondaryOpen: boolean
  bottomOpen: boolean
  primaryWidth: number
  secondaryWidth: number
  bottomHeight: number
}
export const defaultWorkspaceLayout: WorkspaceLayout = {
  primaryOpen: true,
  secondaryOpen: false,
  bottomOpen: false,
  primaryWidth: 240,
  secondaryWidth: 260,
  bottomHeight: 220,
}
const isLayout = (v: unknown): v is WorkspaceLayout =>
  typeof v === "object" &&
  v !== null &&
  Object.entries(defaultWorkspaceLayout).every(([k, d]) => {
    const x = (v as Record<string, unknown>)[k]
    return typeof x === typeof d && (typeof x !== "number" || (Number.isFinite(x) && x >= 0 && x < 4000))
  })
export function useWorkspaceLayout({
  storage,
  storageKey = "kaiwen-workspace",
  initial,
}: { storage?: PreferenceStorage; storageKey?: string; initial?: Partial<WorkspaceLayout> } = {}) {
  const [layout, setLayout] = usePersistentState<WorkspaceLayout>(
    storageKey,
    { ...defaultWorkspaceLayout, ...initial },
    storage,
    isLayout,
  )
  const update = React.useCallback(
    (patch: Partial<WorkspaceLayout>) => setLayout((l) => ({ ...l, ...patch })),
    [setLayout],
  )
  const toggle = React.useCallback(
    (key: "primaryOpen" | "secondaryOpen" | "bottomOpen") => setLayout((l) => ({ ...l, [key]: !l[key] })),
    [setLayout],
  )
  return { layout, update, toggle }
}
