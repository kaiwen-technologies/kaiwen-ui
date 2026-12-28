"use client"

import { useT } from "@kaiwen-ui/core"
import { cn, Menubar } from "@kaiwen-ui/web"
import { MinusIcon, SquareIcon, XIcon } from "lucide-react"
import * as React from "react"
import { useWindow } from "./adapter.ts"

type ControlProps = Omit<React.ComponentProps<"button">, "aria-label">
const noDrag = { WebkitAppRegion: "no-drag" } as React.CSSProperties

function WindowButton({
  label,
  onClick,
  danger,
  className,
  ...props
}: ControlProps & { label: string; danger?: boolean }) {
  const t = useT()
  const { adapter } = useWindow()
  return (
    <button
      type="button"
      aria-label={label}
      title={adapter.kind === "simulated" ? t("window.simulated") : label}
      onClick={onClick}
      style={noDrag}
      className={cn(
        "text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:ring-ring grid h-full w-11 place-items-center outline-none focus-visible:ring-2 focus-visible:ring-inset",
        danger && "hover:bg-destructive hover:text-destructive-foreground",
        className,
      )}
      {...props}
    />
  )
}
export function MinimizeButton(props: ControlProps) {
  const t = useT()
  const { adapter } = useWindow()
  return (
    <WindowButton label={t("window.minimize")} onClick={() => void adapter.minimize()} {...props}>
      <MinusIcon className="size-3.5" />
    </WindowButton>
  )
}
export function MaximizeButton(props: ControlProps) {
  const t = useT()
  const { adapter } = useWindow()
  return (
    <WindowButton label={t("window.maximize")} onClick={() => void adapter.toggleMaximize()} {...props}>
      <SquareIcon className="size-3" />
    </WindowButton>
  )
}
export function RestoreButton(props: ControlProps) {
  const t = useT()
  const { adapter } = useWindow()
  return (
    <WindowButton label={t("window.restore")} onClick={() => void adapter.toggleMaximize()} {...props}>
      <svg viewBox="0 0 12 12" className="lucide size-3" fill="none" stroke="currentColor" aria-hidden>
        <path d="M3.5 3.5V1.5h7v7h-2M1.5 3.5h7v7h-7z" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
    </WindowButton>
  )
}
export function CloseButton(props: ControlProps) {
  const t = useT()
  const { adapter } = useWindow()
  return (
    <WindowButton danger label={t("window.close")} onClick={() => void adapter.close()} {...props}>
      <XIcon className="size-4" />
    </WindowButton>
  )
}
/** Renders nothing on macOS, where the OS draws the traffic lights over the titlebar. */
export function WindowControls({ className, ...props }: React.ComponentProps<"div">) {
  const t = useT()
  const { adapter, state } = useWindow()
  if (adapter.platform === "macos" && adapter.kind === "native") return null
  return (
    <div
      data-slot="window-controls"
      data-adapter={adapter.kind}
      role="group"
      aria-label={t("window.controls")}
      className={cn("ms-auto flex h-full shrink-0", className)}
      {...props}
    >
      <MinimizeButton />
      {state.maximized ? <RestoreButton /> : <MaximizeButton />}
      <CloseButton />
    </div>
  )
}

const interactive = "button, a, input, textarea, select, [role=tab], [role=menuitem], [data-no-drag]"
export function WindowDragRegion({
  className,
  style,
  onPointerDown,
  onDoubleClick,
  ...props
}: React.ComponentProps<"div">) {
  const { adapter } = useWindow()
  const own = (e: React.SyntheticEvent) => !(e.target as Element).closest(interactive)
  return (
    <div
      data-slot="window-drag-region"
      className={cn("select-none", className)}
      style={{ WebkitAppRegion: "drag", ...style } as React.CSSProperties}
      onPointerDown={(e) => {
        onPointerDown?.(e)
        if (e.button === 0 && e.detail < 2 && own(e)) void adapter.startDragging?.()
      }}
      onDoubleClick={(e) => {
        onDoubleClick?.(e)
        if (own(e)) void adapter.toggleMaximize()
      }}
      {...props}
    />
  )
}
export function WindowTitlebar({
  title,
  icon,
  children,
  controls = true,
  className,
  ...props
}: { title?: React.ReactNode; icon?: React.ReactNode; controls?: boolean } & Omit<
  React.ComponentProps<"header">,
  "title"
>) {
  const { adapter, state } = useWindow()
  return (
    <header
      data-slot="window-titlebar"
      data-focused={state.focused}
      className={cn(
        "bg-toolbar text-muted-foreground data-[focused=false]:text-subtle-foreground flex h-(--k-titlebar) shrink-0 items-stretch border-b text-sm",
        className,
      )}
      {...props}
    >
      <WindowDragRegion
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2 ps-3 [&>svg]:size-4 [&>svg]:shrink-0",
          adapter.platform === "macos" && adapter.kind === "native" && "ps-20",
        )}
      >
        {icon}
        {title && <span className="truncate">{title}</span>}
        {children}
      </WindowDragRegion>
      {controls && <WindowControls />}
    </header>
  )
}
/** Application menu for the titlebar: a Menubar without its own frame. */
export function WindowMenu({ className, ...props }: React.ComponentProps<typeof Menubar>) {
  return (
    <Menubar
      data-no-drag
      className={cn("h-full border-0 bg-transparent p-0 shadow-none", className)}
      style={noDrag}
      {...props}
    />
  )
}
export function WindowFrame({ className, ...props }: React.ComponentProps<"div">) {
  const { adapter } = useWindow()
  return (
    <div
      data-slot="window-frame"
      className={cn(
        "bg-background text-foreground flex size-full min-h-0 flex-col overflow-hidden",
        adapter.kind === "simulated" && "rounded-lg border shadow-floating",
        className,
      )}
      {...props}
    />
  )
}
export function WindowStateIndicator({ className, ...props }: React.ComponentProps<"span">) {
  const t = useT()
  const { state } = useWindow()
  return (
    <span
      data-slot="window-state-indicator"
      className={cn("text-subtle-foreground text-xs", className)}
      {...props}
    >
      {t(state.maximized ? "window.maximize" : "window.restore")}
    </span>
  )
}
