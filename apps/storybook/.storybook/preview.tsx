import { DocumentLocale, Toaster, TooltipProvider } from "@kaiwen-ui/web"
import { LocaleProvider } from "@kaiwen-ui/core"
import { WindowProvider, createWebPreviewAdapter } from "@kaiwen-ui/desktop"
import { ThemeProvider, useTheme } from "@kaiwen-ui/web/theme"
import type { Density, ThemeModePreference } from "@kaiwen-ui/tokens"
import type { Decorator, Preview } from "@storybook/react-vite"
import * as React from "react"
import "../src/styles.css"

const adapter = createWebPreviewAdapter()
interface Settings {
  theme: ThemeModePreference
  density: Density
  motion: "system" | "full" | "reduced"
  contrast: "system" | "normal" | "high"
}
function Apply({ theme, density, motion, contrast }: Settings) {
  const { setMode, setDensity, setMotion, setContrast } = useTheme()
  React.useLayoutEffect(() => {
    setMode(theme)
    setDensity(density)
    setMotion(motion)
    setContrast(contrast)
  }, [theme, density, motion, contrast, setMode, setDensity, setMotion, setContrast])
  return null
}
const withProviders: Decorator = (Story, { globals, parameters }) => (
  <LocaleProvider locale={globals.locale as string}>
    <DocumentLocale>
      <ThemeProvider storage={null}>
        <Apply {...(globals as unknown as Settings)} />
        <WindowProvider adapter={adapter}>
          <TooltipProvider>
            <div className={parameters.layout === "fullscreen" ? "h-dvh" : "w-full"}>
              <React.Suspense fallback={null}>
                <Story />
              </React.Suspense>
            </div>
            <Toaster />
          </TooltipProvider>
        </WindowProvider>
      </ThemeProvider>
    </DocumentLocale>
  </LocaleProvider>
)
const menu = (title: string, icon: string, items: [string, string][]) => ({
  description: title,
  toolbar: {
    title,
    icon,
    dynamicTitle: true,
    items: items.map(([value, label]) => ({ value, title: label })),
  },
})

const preview: Preview = {
  decorators: [withProviders],
  initialGlobals: {
    theme: "system",
    density: "comfortable",
    locale: "en",
    motion: "system",
    contrast: "system",
  },
  globalTypes: {
    theme: menu("Theme", "contrast", [
      ["light", "Light"],
      ["dark", "Dark"],
      ["system", "System theme"],
    ]),
    density: menu("Density", "component", [
      ["compact", "Compact"],
      ["comfortable", "Comfortable"],
      ["touch", "Touch"],
    ]),
    locale: menu("Language", "globe", [
      ["en", "English"],
      ["tr", "Türkçe"],
      ["ar", "العربية"],
    ]),
    motion: menu("Motion", "play", [
      ["system", "System motion"],
      ["full", "Full motion"],
      ["reduced", "Reduced motion"],
    ]),
    contrast: menu("Contrast", "eye", [
      ["system", "System contrast"],
      ["normal", "Normal contrast"],
      ["high", "High contrast"],
    ]),
  },
  parameters: {
    layout: "padded",
    backgrounds: { disable: true },
    controls: { expanded: true },
    // The mismatch rule is experimental in axe and reports shortcuts and calendar days, whose names contain what is shown.
    a11y: { test: "error", config: { rules: [{ id: "label-content-name-mismatch", enabled: false }] } },
    viewport: {
      options: {
        phone: { name: "Phone", styles: { width: "375px", height: "740px" } },
        tablet: { name: "Tablet", styles: { width: "768px", height: "1024px" } },
        wide: { name: "Wide", styles: { width: "1440px", height: "900px" } },
      },
    },
    options: {
      storySort: {
        order: [
          "Foundations",
          ["Colors", "Typography", "Icons", "Spacing", "Density", "Motion"],
          "Core",
          "Audio",
          "AI",
          "Agents",
          "Desktop",
          "Workspace",
          "Blocks",
          "Layouts",
          "Templates",
        ],
      },
    },
  },
}
export default preview
