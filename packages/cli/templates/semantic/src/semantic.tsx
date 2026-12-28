import { Button } from "@kaiwen-ui/web"
import { useT } from "@kaiwen-ui/core"
import { SemanticUIProvider, useSemanticPages } from "@kaiwen-ui/semantic"
import * as React from "react"
import { pages } from "./pages"

/** Development only. Production builds create no store, and every semantic hook does nothing. */
const enabled = import.meta.env.DEV
const Inspector = React.lazy(() => import("@kaiwen-ui/inspector").then((m) => ({ default: m.Inspector })))

function Pages() {
  const t = useT()
  useSemanticPages(
    pages.map((p, order) => ({
      id: `page.${p.id}`,
      title: p.label(t),
      order,
      navigate: () => {
        window.location.hash = `/${p.id}`
      },
    })),
  )
  return null
}
export function Semantics({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  if (!enabled) return children
  return (
    <SemanticUIProvider>
      <Pages />
      <div className="flex h-full">
        <div className="min-w-0 flex-1">{children}</div>
        {open && (
          <React.Suspense>
            <Inspector className="w-96 border-s" onClose={() => setOpen(false)} />
          </React.Suspense>
        )}
      </div>
      {!open && (
        <Button size="sm" variant="outline" className="fixed end-3 bottom-3" onClick={() => setOpen(true)}>
          Inspector
        </Button>
      )}
    </SemanticUIProvider>
  )
}
