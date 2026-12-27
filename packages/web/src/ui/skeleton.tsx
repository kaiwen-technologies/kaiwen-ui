// Adapted from shadcn/ui (MIT): https://ui.shadcn.com/docs/components/skeleton
import { cn } from "../lib/utils.ts"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-muted rounded-md animate-pulse", className)}
      {...props}
    />
  )
}

export { Skeleton }
