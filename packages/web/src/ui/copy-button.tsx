"use client"

import { useT } from "@kaiwen/ui-core"
import { CheckIcon, CopyIcon } from "lucide-react"
import * as React from "react"
import { IconButton, type IconButtonProps } from "./icon-button.tsx"

/** Copies text and confirms it, both visually and to screen readers. */
export function CopyButton({
  value,
  onCopied,
  ...props
}: { value: string; onCopied?: () => void } & Omit<IconButtonProps, "label" | "value">) {
  const t = useT()
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <>
      <IconButton
        label={t(copied ? "common.copied" : "common.copy")}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
          } catch {
            return // Clipboard blocked: keep the copy icon so the UI does not claim success.
          }
          setCopied(true)
          onCopied?.()
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), 1500)
        }}
        {...props}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </IconButton>
      <span role="status" className="sr-only">
        {copied ? t("common.copied") : ""}
      </span>
    </>
  )
}
