import { Button, cn, ToggleGroup, ToggleGroupItem, useTheme } from "@kaiwen/ui"
import { useLocale, useText, type L } from "@kaiwen/ui-core"
import type { Density, ThemeConfig, ThemeMode } from "@kaiwen/ui-tokens"
import { ExternalLinkIcon, MonitorIcon, SmartphoneIcon, TabletIcon } from "lucide-react"
import * as React from "react"
import { connectFrame } from "./bridge.ts"
import { DeviceFrame, devices } from "./device.tsx"
import { href } from "./router.ts"

export type Viewport = "desktop" | "tablet" | "mobile"
const labels: Record<Viewport, L> = {
  desktop: ["Desktop width", "Masaüstü genişliği"],
  tablet: ["Tablet width", "Tablet genişliği"],
  mobile: ["Phone width", "Telefon genişliği"],
}

export function ViewportToggle({
  value,
  onValueChange,
  native,
}: {
  /** Mobile components have no desktop size. */
  native?: boolean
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
      {!native && (
        <ToggleGroupItem value="desktop" aria-label={x(labels.desktop)}>
          <MonitorIcon />
        </ToggleGroupItem>
      )}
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
  /** Narrowest page to lay out in a desktop preview. A smaller space shows it scaled down. */
  minWidth?: number
  /** Shrink a device to the height of the box as well. */
  contain?: boolean
  theme?: ThemeConfig
  mode?: ThemeMode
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
  minWidth,
  contain,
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
  const framed = viewport !== "desktop"
  const link = React.useRef<ReturnType<typeof connectFrame>>(null)
  const [height, setHeight] = React.useState<number | null>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) => setWidth(e!.contentRect.width))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  React.useEffect(() => {
    link.current = connectFrame(ref.current!, () => latest.current, setHeight)
    return () => link.current?.disconnect()
    // A device puts the frame in another place, which makes a new document.
  }, [framed])
  const key = JSON.stringify(settings)
  React.useEffect(() => {
    latest.current = JSON.parse(key) as typeof settings
    link.current?.send()
  }, [key])
  // The mobile build takes its first settings from the address, and later ones as messages.
  const [initial] = React.useState(() => mobileUrl("$", locale, settings.mode))
  // Below this a scaled page would be unreadable, so a phone shows it at its own size.
  const scale = viewport === "desktop" && minWidth && width > 480 ? Math.min(1, width / minWidth) : 1
  const frame = (
    <iframe
      ref={ref}
      title={title}
      loading="lazy"
      src={native ? initial.replace("%24", encodeURIComponent(src)) : href(`frame/${src}`)}
      className="bg-background block border-0"
      style={
        viewport === "desktop"
          ? {
              width: `${100 / scale}%`,
              height: `${100 / scale}%`,
              transform: scale < 1 ? `scale(${scale})` : undefined,
              transformOrigin: "0 0",
            }
          : { width: devices[viewport].width, height: "100%" }
      }
    />
  )
  return (
    <div
      ref={box}
      className={cn(
        "min-h-0",
        viewport === "desktop" ? "overflow-hidden" : "bg-surface-recessed p-4 sm:p-6",
        className,
      )}
    >
      {viewport === "desktop" ? (
        frame
      ) : (
        <DeviceFrame device={viewport} height={height} contain={contain} theme={theme} mode={mode}>
          {frame}
        </DeviceFrame>
      )}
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
