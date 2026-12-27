import * as React from "react"
import { Button, Text, ThemeProvider, ThemeScope, useTheme } from "@kaiwen/ui"
import { createMemoryStorage, LocaleProvider, Msg, useLocale } from "@kaiwen/ui-core"
import { Inspector } from "@kaiwen/ui-inspector"
import {
  SemanticBoundary,
  SemanticPage,
  SemanticRegion,
  SemanticScope,
  SemanticUIProvider,
} from "@kaiwen/ui-semantic"

const storage = createMemoryStorage()

function ThemeToggle() {
  const { mode, setMode } = useTheme()
  return (
    <Button variant="outline" size="sm" onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
      Switch to {mode === "dark" ? "light" : "dark"}
    </Button>
  )
}
function LocaleToggle() {
  const { locale, setLocale } = useLocale()
  return (
    <Button variant="outline" size="sm" onClick={() => setLocale(locale === "tr" ? "en" : "tr")}>
      <Msg id="common.search" />
    </Button>
  )
}
export const ThemeProviderExample = () => (
  <ThemeProvider storage={storage}>
    <ThemeToggle />
  </ThemeProvider>
)
export const ThemeScopeExample = () => (
  <ThemeScope mode="dark" density="compact" className="bg-background text-foreground rounded-md border p-4">
    <Text>Always dark, whatever the page uses.</Text>
  </ThemeScope>
)
export const LocaleProviderExample = () => (
  <LocaleProvider storage={storage}>
    <LocaleToggle />
  </LocaleProvider>
)
export const MsgExample = () => (
  <p className="text-sm">
    <Msg id="common.search" />
  </p>
)
export const SemanticUiProviderExample = () => (
  <SemanticUIProvider>
    <SemanticPage id="projects" title="Projects" route="/projects">
      <SemanticRegion id="projects.list" role="region" label="Project list">
        <p className="text-sm">Atlas, Beacon</p>
      </SemanticRegion>
    </SemanticPage>
  </SemanticUIProvider>
)
export const SemanticPageExample = () => (
  <SemanticPage id="projects" title="Projects" route="/projects">
    <p className="text-sm">Registered while mounted. Without a provider this renders its children only.</p>
  </SemanticPage>
)
export const SemanticRegionExample = () => (
  <SemanticRegion id="projects.list" role="region" label="Project list">
    <p className="text-sm">Atlas, Beacon</p>
  </SemanticRegion>
)
export const SemanticScopeExample = () => (
  <SemanticScope windowId="main" workspaceId="atlas">
    <p className="text-sm">Nodes inside carry this window and workspace.</p>
  </SemanticScope>
)
export const SemanticBoundaryExample = () => (
  <SemanticBoundary>
    <p className="text-sm">Hidden from the semantic registry, for example because it is private.</p>
  </SemanticBoundary>
)
export const InspectorExample = () => (
  <SemanticUIProvider>
    <SemanticPage id="projects" title="Projects">
      <Inspector className="h-96" />
    </SemanticPage>
  </SemanticUIProvider>
)
