import * as React from "react"
import { usePath } from "./router.ts"

// Preview frames start without the catalog and the site around it.
const Frame = React.lazy(() => import("./frame.tsx").then((m) => ({ default: m.Frame })))
const Site = React.lazy(() => import("./site.tsx").then((m) => ({ default: m.Site })))
export function Root() {
  const path = usePath()
  return (
    <React.Suspense fallback={null}>
      {path.startsWith("/frame/") ? <Frame path={path} /> : <Site path={path} />}
    </React.Suspense>
  )
}
