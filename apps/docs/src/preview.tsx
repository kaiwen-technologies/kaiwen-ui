import { Button, cn, ToggleGroup, ToggleGroupItem, useTheme } from "@kaiwen/ui"
import { useLocale, useText, type L } from "@kaiwen/ui-core"
import type { Density, ThemeConfig, ThemeModePreference } from "@kaiwen/ui-tokens"
import { ExternalLinkIcon, MonitorIcon, SmartphoneIcon, TabletIcon } from "lucide-react"
import * as React from "react"
import { connectFrame } from "./bridge.ts"
import { href } from "./router.ts"

export type Viewport = "desktop" | "tablet" | "mobile"
export const viewportSize: Record<Viewport, { width: number; height: number } | null> = {
  desktop: null,
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 780 },
}
const labels: Record<Viewport, L> = {
  desktop: ["Desktop width", "Masaüstü genişliği"],
  tablet: ["Tablet width", "Tablet genişliği"],
  mobile: ["Phone width", "Telefon genişliği"],
}

export function ViewportToggle({
  value,
  onValueChange,
}: {
  value: Viewport
  onValueChange: (v: Viewport) => void
}) {
  const x = useText()
  return (
    <ToggleGroup
      type="single"
      size="sm"
      value={value}
      onValueChange={(v) => v && onValueChange(v as Viewport)}
      aria-label={x(["Preview size", "Önizleme boyutu"])}
    >
      <ToggleGroupItem value="desktop" aria-label={x(labels.desktop)}>
        <MonitorIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="tablet" aria-label={x(labels.tablet)}>
        <TabletIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="mobile" aria-label={x(labels.mobile)}>
        <SmartphoneIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
export interface PreviewFrameProps {
  /** `page/<id>`, `example/<id>` or `scene/<id>` for web, or a screen of the mobile build. */
  src: string
  native?: boolean
  title: string
  viewport?: Viewport
  theme?: ThemeConfig
  mode?: ThemeModePreference
  density?: Density
  className?: string
}
const mobileUrl = (screen: string, locale: string, mode: string) =>
  href(`mobile/index.html?screen=${encodeURIComponent(screen)}&locale=${locale}&mode=${mode}`)

/** Shows a page in its own document, so media queries, portals and shortcuts behave as in an app. */
export function PreviewFrame({
  src,
  native,
  title,
  viewport = "desktop",
  theme,
  mode,
  density,
  className,
}: PreviewFrameProps) {
  const ref = React.useRef<HTMLIFrameElement>(null)
  const { locale } = useLocale()
  const page = useTheme()
  const settings = {
    theme: theme ?? page.theme,
    mode: mode ?? page.mode,
    density: density ?? (native ? undefined : page.density),
    locale,
  }
  const latest = React.useRef(settings)
  const link = React.useRef<ReturnType<typeof connectFrame>>(null)
  React.useEffect(() => {
    link.current = connectFrame(ref.current!, () => latest.current)
    return () => link.current?.disconnect()
  }, [])
  const key = JSON.stringify(settings)
  React.useEffect(() => {
    latest.current = JSON.parse(key) as typeof settings
    link.current?.send()
  }, [key])
  // The mobile build takes its first settings from the address, and later ones as messages.
  const [initial] = React.useState(() => mobileUrl("$", locale, settings.mode))
  const size = viewportSize[viewport]
  return (
    <div className={cn("bg-surface-recessed flex min-h-0 justify-center overflow-auto", className)}>
      <iframe
        ref={ref}
        title={title}
        loading="lazy"
        src={native ? initial.replace("%24", encodeURIComponent(src)) : href(`frame/${src}`)}
        className={cn("bg-background shrink-0", size ? "my-4 rounded-lg border" : "size-full")}
        style={size ? { width: size.width, height: size.height } : undefined}
      />
    </div>
  )
}
export function OpenFrame({ src, native }: { src: string; native?: boolean }) {
  const x = useText()
  const { locale } = useLocale()
  const { mode } = useTheme()
  return (
    <Button asChild size="sm" variant="ghost">
      <a href={native ? mobileUrl(src, locale, mode) : href(`frame/${src}`)} target="_blank" rel="noreferrer">
        <ExternalLinkIcon />
        {x(["Full screen", "Tam ekran"])}
      </a>
    </Button>
  )
}
