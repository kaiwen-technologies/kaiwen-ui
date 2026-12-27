// Adapted from shadcn/ui (MIT): https://ui.shadcn.com/docs/components/spinner
import { cn } from "../lib/utils.ts"
import { Loader2Icon } from "lucide-react";
import { useT } from "@kaiwen/ui-core";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
    const t = useT()
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label={t("common.loading")}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
