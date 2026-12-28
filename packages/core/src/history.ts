import { useCallback, useState } from "react"

interface History<T> {
  past: T[]
  present: T
  future: T[]
}

/** Bounded undo/redo state. */
export function useHistory<T>(initial: T, limit = 100) {
  const [h, setH] = useState<History<T>>({ past: [], present: initial, future: [] })
  const set = useCallback(
    (next: T | ((prev: T) => T)) =>
      setH((s) => {
        const present = typeof next === "function" ? (next as (p: T) => T)(s.present) : next
        return Object.is(present, s.present)
          ? s
          : { past: [...s.past, s.present].slice(-limit), present, future: [] }
      }),
    [limit],
  )
  const undo = useCallback(
    () =>
      setH((s) =>
        s.past.length
          ? { past: s.past.slice(0, -1), present: s.past.at(-1)!, future: [s.present, ...s.future] }
          : s,
      ),
    [],
  )
  const redo = useCallback(
    () =>
      setH((s) =>
        s.future.length
          ? { past: [...s.past, s.present], present: s.future[0]!, future: s.future.slice(1) }
          : s,
      ),
    [],
  )
  return { value: h.present, set, undo, redo, canUndo: h.past.length > 0, canRedo: h.future.length > 0 }
}
