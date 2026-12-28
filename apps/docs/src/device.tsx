import { cn, ThemeScope } from "@kaiwen-ui/web"
import type { ThemeConfig, ThemeMode } from "@kaiwen-ui/tokens"
import { BatteryFullIcon, SignalIcon, WifiIcon } from "lucide-react"
import * as React from "react"

export type Device = "tablet" | "mobile"
/** `min` and `max` bound the screen when it follows its content. */
export const devices: Record<Device, { width: number; min: number; max: number }> = {
  tablet: { width: 768, min: 320, max: 960 },
  mobile: { width: 390, min: 300, max: 760 },
}
/** Two borders of a pixel and eight pixels between them. */
const BEZEL = 10
const BARS = 28 + 18

/**
 * A plain phone or tablet around a preview. It shrinks to the space it is given instead of scrolling,
 * and the content keeps its real width, so media queries still answer for the device.
 */
export function DeviceFrame({
  device,
  height,
  contain,
  theme,
  mode,
  children,
}: {
  device: Device
  /** Height of the content, or null for a full screen. */
  height: number | null
  /** Fit the height of the surrounding box too. */
  contain?: boolean
  theme?: ThemeConfig
  mode?: ThemeMode
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState<{ width: number; height: number }>()
  React.useLayoutEffect(() => {
    const observer = new ResizeObserver(([e]) => {
      const { width, height } = e!.contentRect
      setRoom({ width, height })
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  const { width, min, max } = devices[device]
  const screen = height === null ? max : Math.min(max, Math.max(min, height))
  const outer = { width: width + 2 * BEZEL, height: screen + BARS + 2 * BEZEL }
  const scale = room
    ? Math.min(1, room.width / outer.width, contain ? Math.max(0.45, room.height / outer.height) : 1)
    : 1
  return (
    <div ref={ref} className={cn("w-full min-w-0", contain && "h-full min-h-0")}>
      <div
        className="relative mx-auto"
        style={{ width: outer.width * scale, height: outer.height * scale }}
        data-slot="device-frame"
      >
        {/* The corners and the shadow draw a device, not a surface of the design system. */}
        {/* eslint-disable kaiwen/radius-scale, kaiwen/shadow-tokens */}
        <ThemeScope
          theme={theme}
          mode={mode}
          className="bg-muted absolute start-0 top-0 rounded-[2.25rem] border shadow-md"
          style={{ ...outer, padding: BEZEL - 2, transform: `scale(${scale})`, transformOrigin: "0 0" }}
          dir="ltr"
        >
          <div className="bg-background flex h-full flex-col overflow-hidden rounded-[1.75rem] border">
            <div
              aria-hidden
              className="flex h-7 shrink-0 items-center justify-between px-6 text-xs font-medium tabular-nums [&_svg]:size-3.5"
            >
              9:41
              <span className="flex items-center gap-1">
                <SignalIcon />
                <WifiIcon />
                <BatteryFullIcon />
              </span>
            </div>
            <div className="min-h-0 flex-1">{children}</div>
            <div aria-hidden className="flex h-4.5 shrink-0 items-center justify-center">
              <span className="bg-foreground/40 h-1 w-28 rounded-full" />
            </div>
          </div>
        </ThemeScope>
        {/* eslint-enable kaiwen/radius-scale, kaiwen/shadow-tokens */}
      </div>
    </div>
  )
}
