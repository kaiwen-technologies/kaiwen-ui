import { DocumentLocale, TooltipProvider, Toaster, Spinner } from "@kaiwen-ui/web"
import { LocaleProvider } from "@kaiwen-ui/core"
import { browserStorage, ThemeProvider } from "@kaiwen-ui/web/theme"
import * as React from "react"
import { ComponentPage, ComponentsPage } from "./components-page.tsx"
import { ApiPage, FoundationPage, GuidePage, NotFound } from "./guides-page.tsx"
import { Shell } from "./shell.tsx"
import { TemplatePage, TemplatesPage } from "./templates-page.tsx"

const HomePage = React.lazy(() => import("./home.tsx").then((m) => ({ default: m.HomePage })))
const Studio = React.lazy(() => import("./studio.tsx").then((m) => ({ default: m.Studio })))
const Lab = React.lazy(() => import("./lab.tsx").then((m) => ({ default: m.Lab })))

function Page({ path }: { path: string }) {
  const [, area = "", ...rest] = path.split("/")
  const id = rest.join("/")
  switch (area) {
    case "":
      return <HomePage />
    case "docs":
      return <GuidePage id={id} />
    case "foundations":
      return <FoundationPage id={id} />
    case "components":
      return id ? <ComponentPage key={id} id={id} /> : <ComponentsPage />
    case "templates":
      return id ? <TemplatePage key={id} id={id} /> : <TemplatesPage />
    case "api":
      return <ApiPage />
    case "studio":
      return <Studio />
    case "performance":
      return <Lab />
    default:
      return <NotFound />
  }
}
export function Site({ path }: { path: string }) {
  return (
    <LocaleProvider storage={browserStorage}>
      <DocumentLocale>
        <ThemeProvider storage={browserStorage}>
          <TooltipProvider>
            <Shell path={path}>
              <React.Suspense
                fallback={
                  <div className="grid h-full place-items-center">
                    <Spinner />
                  </div>
                }
              >
                <Page path={path} />
              </React.Suspense>
            </Shell>
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </DocumentLocale>
    </LocaleProvider>
  )
}
