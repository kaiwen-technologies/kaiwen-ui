// Adapted from ElevenLabs UI (MIT): https://ui.elevenlabs.io/docs/components/response
"use client"

import { memo, type ComponentProps } from "react"
import { Streamdown } from "streamdown"

import { cn } from "../lib/utils.ts"

type ResponseProps = ComponentProps<typeof Streamdown>

export const Response = memo(
  ({ className, ...props }: ResponseProps) => (
    <Streamdown
      className={cn(
        "size-full [&_ol]:list-outside [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-outside [&_ul]:list-disc [&_ul]:ps-6 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        className,
      )}
      {...props}
    />
  ),
  (prevProps, nextProps) => prevProps.children === nextProps.children,
)

Response.displayName = "Response"
