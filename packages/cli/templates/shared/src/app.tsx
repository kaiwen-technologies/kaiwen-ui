import { Spinner } from "@kaiwen-ui/web"
import { useT } from "@kaiwen-ui/core"
import { ActivityBar, WindowFrame, WindowTitlebar } from "@kaiwen-ui/desktop"
import { Embedded } from "@kaiwen-ui/templates"
import * as React from "react"
import { showTitlebar } from "./platform"
import { pages } from "./pages"
/*semantic-page-import*/

const read = () => decodeURIComponent(window.location.hash.slice(2)) || "home"
function useRoute() {
  const route = React.useSyncExternalStore((notify) => {
    window.addEventListener("hashchange", notify)
    return () => window.removeEventListener("hashchange", notify)
  }, read)
  return pages.find((p) => p.id === route) ?? pages[0]!
}

export function App() {
  const t = useT()
  const page = useRoute()
  const items = (place: "main" | "footer") =>
    pages
      .filter((p) => (p.footer ? "footer" : "main") === place)
      .map((p) => ({ id: p.id, label: p.label(t), icon: <p.icon /> }))
  const navigate = (id: string) => {
    window.location.hash = `/${id}`
  }
  return (
    <WindowFrame>
      {showTitlebar && <WindowTitlebar title="__TITLE__" />}
      <div className="flex min-h-0 flex-1">
        <ActivityBar
          items={[...items("main"), ...items("footer")]}
          value={page.id}
          onValueChange={navigate}
        />
        <main className="min-h-0 min-w-0 flex-1 overflow-auto" key={page.id}>
          <React.Suspense
            fallback={
              <div className="flex h-full items-center justify-center">
                <Spinner aria-label={t("app.loading")} />
              </div>
            }
          >
            <Embedded>
              <page.component />
            </Embedded>
          </React.Suspense>
        </main>
      </div>
    </WindowFrame>
  )
}
