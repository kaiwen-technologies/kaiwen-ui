"use client"

import { cn, CopyButton } from "@kaiwen-ui/web"

/** Read-only code with a copy button. No highlighter is loaded; use `@kaiwen-ui/web/highlight` when you need colors. */
export function CodeSnippet({
  code,
  label,
  className,
}: {
  code: string
  label?: string
  className?: string
}) {
  return (
    <div dir="ltr" className={cn("bg-surface-recessed relative rounded-lg border", className)}>
      <pre
        tabIndex={0}
        aria-label={label}
        className="focus-visible:ring-ring overflow-x-auto rounded-lg p-3 pe-10 font-mono text-xs leading-5 outline-none focus-visible:ring-2"
      >
        <code>{code}</code>
      </pre>
      <CopyButton value={code} className="absolute end-1.5 top-1.5" />
    </div>
  )
}
