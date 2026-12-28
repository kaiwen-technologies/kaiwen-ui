import * as React from "react"
import { cn } from "../lib/utils.ts"

/** Equivalent of the ElevenLabs UI shimmering-text, using the CSS shimmer utility instead of a JS animation. */
export function ShimmeringText({
  text,
  className,
  ...props
}: { text: string } & React.ComponentProps<"span">) {
  return (
    <span
      data-slot="shimmering-text"
      className={cn("shimmer motion-reduce:shimmer-none text-muted-foreground", className)}
      {...props}
    >
      {text}
    </span>
  )
}
