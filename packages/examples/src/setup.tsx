import * as React from "react"
import {
  Button,
  Text,
  ThemeProvider,
  ThemeScope,
  useTheme,
  ToggleGroup,
  ToggleGroupItem,
} from "@kaiwen-ui/web"
import { createMemoryStorage, LocaleProvider, Msg, useLocale } from "@kaiwen-ui/core"
import { Inspector } from "@kaiwen-ui/inspector"
import {
  SemanticBoundary,
  SemanticPage,
  SemanticRegion,
  SemanticScope,
  SemanticUIProvider,
} from "@kaiwen-ui/semantic"

const storage = createMemoryStorage()
const Described = ({ path, children }: { path: string; children: React.ReactNode }) => (
  <div className="rounded-lg border p-4 text-sm">
    <p className="text-muted-foreground mb-1 font-mono text-xs">{path}</p>
    <p>{children}</p>
  </div>
)

function ThemeToggle() {
  const { mode, setMode } = useTheme()
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={mode}
      onValueChange={(v) => v && setMode(v as typeof mode)}
      aria-label="Theme"
    >
      <ToggleGroupItem value="light">Light</ToggleGroupItem>
      <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
      <ToggleGroupItem value="system">System</ToggleGroupItem>
    </ToggleGroup>
  )
}
function LocaleToggle() {
  const { locale, setLocale } = useLocale()
  return (
    <div className="grid justify-items-center gap-4 text-sm">
      <ToggleGroup
        type="single"
        variant="outline"
        value={locale}
        onValueChange={(v) => v && setLocale(v)}
        aria-label="Language"
      >
        <ToggleGroupItem value="en">English</ToggleGroupItem>
        <ToggleGroupItem value="tr">Türkçe</ToggleGroupItem>
      </ToggleGroup>
      <p>
        <Msg id="common.search" />, <Msg id="audio.record" />,{" "}
        {new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
          Date.UTC(2026, 2, 12),
        )}
      </p>
    </div>
  )
}
export const ThemeProviderExample = () => (
  <ThemeProvider storage={storage}>
    <ThemeToggle />
  </ThemeProvider>
)
export const ThemeScopeExample = () => (
  <div className="flex flex-wrap justify-center gap-3">
    {(["light", "dark"] as const).map((mode) => (
      <ThemeScope key={mode} mode={mode} density="compact" className="grid w-56 gap-3 rounded-lg border p-4">
        <Text>Always {mode}</Text>
        <Button size="sm" className="justify-self-start">
          Save changes
        </Button>
      </ThemeScope>
    ))}
  </div>
)
export const LocaleProviderExample = () => (
  <LocaleProvider storage={storage}>
    <LocaleToggle />
  </LocaleProvider>
)
export const MsgExample = () => (
  <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
    {["en", "tr"].map((locale) => (
      <LocaleProvider key={locale} locale={locale}>
        <span lang={locale}>
          <Msg id="common.search" />, <Msg id="audio.record" />
        </span>
      </LocaleProvider>
    ))}
  </div>
)
export const SemanticUiProviderExample = () => (
  <SemanticUIProvider>
    <SemanticPage id="projects" title="Projects" route="/projects">
      <SemanticRegion id="projects.list" role="region" label="Project list">
        <Described path="projects / projects.list">
          An agent or a test can ask what is on this page and find the project list by its id.
        </Described>
      </SemanticRegion>
    </SemanticPage>
  </SemanticUIProvider>
)
export const SemanticPageExample = () => (
  <SemanticPage id="projects" title="Projects" route="/projects">
    <Described path="projects">
      Registered while mounted. Without a provider this renders its children only.
    </Described>
  </SemanticPage>
)
export const SemanticRegionExample = () => (
  <SemanticRegion id="projects.list" role="region" label="Project list">
    <Described path="projects.list">Names one part of the page, here the list of projects.</Described>
  </SemanticRegion>
)
export const SemanticScopeExample = () => (
  <SemanticScope windowId="main" workspaceId="atlas">
    <Described path="window main, workspace atlas">Nodes inside carry this window and workspace.</Described>
  </SemanticScope>
)
export const SemanticBoundaryExample = () => (
  <SemanticBoundary>
    <Described path="not registered">
      Hidden from the semantic registry, for example because it is private.
    </Described>
  </SemanticBoundary>
)
export const InspectorExample = () => (
  <SemanticUIProvider>
    <SemanticPage id="projects" title="Projects">
      <Inspector className="h-96" />
    </SemanticPage>
  </SemanticUIProvider>
)
