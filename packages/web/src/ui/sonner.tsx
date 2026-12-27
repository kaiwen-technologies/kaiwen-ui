// Adapted from shadcn/ui (MIT): https://ui.shadcn.com/docs/components/sonner
"use client"

import { useOptionalTheme } from "../theme/theme-provider.tsx"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  const theme = useOptionalTheme()?.resolvedMode ?? "system"

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon
            className="size-4"
          />
        ),
        info: (
          <InfoIcon
            className="size-4"
          />
        ),
        warning: (
          <TriangleAlertIcon
            className="size-4"
          />
        ),
        error: (
          <OctagonXIcon
            className="size-4"
          />
        ),
        loading: (
          <Loader2Icon
            className="size-4 animate-spin"
          />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--k-radius-lg)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
