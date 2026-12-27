// Adapted from shadcn/ui (MIT): https://ui.shadcn.com/docs/components/direction
"use client"

import * as React from "react"
import { Direction } from "radix-ui"
import { useLocale } from "@kaiwen/ui-core"

function DirectionProvider({
  dir,
  direction,
  children,
}: React.ComponentProps<typeof Direction.DirectionProvider> & {
  direction?: React.ComponentProps<typeof Direction.DirectionProvider>["dir"]
}) {
  return (
    <Direction.DirectionProvider dir={direction ?? dir}>
      {children}
    </Direction.DirectionProvider>
  )
}

const useDirection = Direction.useDirection

/** Keeps `lang` and `dir` of the document, and the direction of menus and popovers, in step with `LocaleProvider`. Use it once, at the root. */
function DocumentLocale({ children }: { children?: React.ReactNode }) {
  const { locale, direction } = useLocale()
  React.useLayoutEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = direction
  }, [locale, direction])
  return <Direction.DirectionProvider dir={direction}>{children}</Direction.DirectionProvider>
}

export { DirectionProvider, DocumentLocale, useDirection }
