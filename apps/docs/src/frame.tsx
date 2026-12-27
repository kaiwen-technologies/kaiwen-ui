import { DocumentLocale, Spinner, Toaster, TooltipProvider } from "@kaiwen/ui"
import { LocaleProvider } from "@kaiwen/ui-core"
import { WindowProvider, createWebPreviewAdapter } from "@kaiwen/ui-desktop"
import { examples } from "@kaiwen/ui-examples"
import { getTemplate } from "@kaiwen/ui-templates"
import { browserStorage, ThemeProvider, useTheme } from "@kaiwen/ui/theme"
import * as React from "react"
import { receiveSettings, type FrameSettings } from "./bridge.ts"

const cache = new Map<string, React.ComponentType>()
function componentOf(kind: string, id: string) {
  const load = kind === "page" ? getTemplate(id)?.load : kind === "example" ? examples[id] : undefined
  if (!load) return undefined
  if (!cache.has(id)) cache.set(id, React.lazy(load))
  return cache.get(id)
}
const Scene = React.lazy(() =>
  import("./scenes.tsx").then((m) => ({
    default: ({ id }: { id: string }) => {
      const C = m.scenes.find((s) => s.id === id)?.Component
      return C ? <C /> : null
    },
  })),
)
const adapter = createWebPreviewAdapter()

function Apply({ mode, density }: FrameSettings) {
  const { setMode, setDensity } = useTheme()
  React.useLayoutEffect(() => {
    if (mode) setMode(mode)
  }, [mode, setMode])
  React.useLayoutEffect(() => {
    if (density) setDensity(density)
  }, [density, setDensity])
  return null
}
/** One page or example without the site around it. */
export function Frame({ path }: { path: string }) {
  const [, , kind = "", id = ""] = path.split("/")
  const [settings, setSettings] = React.useState<FrameSettings>({})
  React.useEffect(() => receiveSettings(setSettings), [])
  const Component = componentOf(kind, id)
  const embedded = window.parent !== window
  const body =
    kind === "scene" ? (
      <Scene id={id} />
    ) : Component ? (
      <Component />
    ) : (
      <p className="p-6 text-sm">Not found: {id}</p>
    )
  return (
    <LocaleProvider {...(settings.locale ? { locale: settings.locale } : { storage: browserStorage })}>
      <DocumentLocale>
        <ThemeProvider theme={settings.theme} storage={embedded ? null : browserStorage}>
          <Apply {...settings} />
          <WindowProvider adapter={adapter}>
            <TooltipProvider>
              <React.Suspense
                fallback={
                  <div className="grid h-full place-items-center">
                    <Spinner />
                  </div>
                }
              >
                {kind === "page" ? (
                  body
                ) : (
                  <div className="grid min-h-full place-items-center p-6">
                    <div className="w-full min-w-0">{body}</div>
                  </div>
                )}
              </React.Suspense>
              <Toaster />
            </TooltipProvider>
          </WindowProvider>
        </ThemeProvider>
      </DocumentLocale>
    </LocaleProvider>
  )
}
