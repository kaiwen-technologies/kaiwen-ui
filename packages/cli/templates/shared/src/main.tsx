import { LocaleProvider } from "@kaiwen-ui/core"
import { WindowProvider } from "@kaiwen-ui/desktop"
import { DocumentLocale, Toaster, TooltipProvider } from "@kaiwen-ui/web"
import { ThemeProvider, browserStorage } from "@kaiwen-ui/web/theme"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./app"
import { ErrorBoundary } from "./error-boundary"
import { messages } from "./messages"
import { density, windowAdapter } from "./platform"
import { theme } from "./theme"
/*semantic-import*/
import "./styles.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LocaleProvider messages={messages} storage={browserStorage}>
      <DocumentLocale>
        <ThemeProvider theme={theme} storage={browserStorage} defaultDensity={density}>
          <WindowProvider adapter={windowAdapter}>
            <TooltipProvider>
              <ErrorBoundary>
                <App />
              </ErrorBoundary>
              <Toaster />
            </TooltipProvider>
          </WindowProvider>
        </ThemeProvider>
      </DocumentLocale>
    </LocaleProvider>
  </StrictMode>,
)
