"use client"

import { cn, IconButton, Tabs, TabsContent, TabsList, TabsTrigger } from "@kaiwen-ui/web"
import { useT } from "@kaiwen-ui/core"
import { useSemanticStore, type SemanticStore } from "@kaiwen-ui/semantic"
import { DownloadIcon, XIcon } from "lucide-react"
import * as React from "react"
import {
  AccessibilityPanel,
  ActionsPanel,
  ApplicationPanel,
  DesignPanel,
  EventsPanel,
  Note,
  PerformancePanel,
  RuntimePanel,
  TokensPanel,
  useInspectorT,
} from "./panels.tsx"
import type { InspectorProfiler } from "./profiler.tsx"

export type InspectorTab =
  "application" | "runtime" | "actions" | "events" | "tokens" | "accessibility" | "performance" | "design"
export interface InspectorProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Lets the developer navigate and run exposed actions. App permission and confirmation rules still apply. */
  allowActions?: boolean
  profiler?: InspectorProfiler
  tabs?: InspectorTab[]
  defaultTab?: InspectorTab
  onClose?: () => void
}
const allTabs: InspectorTab[] = [
  "application",
  "runtime",
  "actions",
  "events",
  "tokens",
  "accessibility",
  "design",
  "performance",
]

function download(store: SemanticStore) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(store.getSnapshot(), null, 2)], { type: "application/json" }),
  )
  const a = Object.assign(document.createElement("a"), { href: url, download: "kaiwen-snapshot.json" })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url))
}

/** Developer panel. Place it in a dock panel or a detached window; load it lazily so production bundles stay clean. */
export function Inspector({
  allowActions = false,
  profiler,
  tabs = allTabs,
  defaultTab,
  onClose,
  className,
  ...props
}: InspectorProps) {
  const t = useInspectorT()
  const common = useT()
  const store = useSemanticStore()
  const needsStore = (tab: InspectorTab) => ["application", "runtime", "actions", "events"].includes(tab)
  const panel = (tab: InspectorTab) => {
    if (needsStore(tab) && !store) return <Note>{t("inspector.disabled")}</Note>
    switch (tab) {
      case "application":
        return <ApplicationPanel store={store!} allowActions={allowActions} />
      case "runtime":
        return <RuntimePanel store={store!} />
      case "actions":
        return <ActionsPanel store={store!} allowActions={allowActions} />
      case "events":
        return <EventsPanel />
      case "tokens":
        return <TokensPanel />
      case "accessibility":
        return <AccessibilityPanel />
      case "design":
        return <DesignPanel store={store} />
      case "performance":
        return <PerformancePanel store={store} profiler={profiler} />
    }
  }
  return (
    <section
      data-kaiwen-inspector=""
      aria-label={t("inspector.title")}
      className={cn("flex h-full min-h-0 flex-col bg-background text-(length:--k-text-sm)", className)}
      {...props}
    >
      <Tabs defaultValue={defaultTab ?? tabs[0]} className="min-h-0 flex-1 gap-0">
        <div className="flex min-h-(--k-toolbar) items-center gap-1 border-b px-1.5">
          <div data-scroll-x className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
            <TabsList variant="line">
              {tabs.map((tab) => (
                <TabsTrigger key={tab} value={tab}>
                  {t(`inspector.${tab}`)}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {store && (
            <IconButton label={t("inspector.export")} onClick={() => download(store)}>
              <DownloadIcon />
            </IconButton>
          )}
          {onClose && (
            <IconButton label={common("common.close")} onClick={onClose}>
              <XIcon />
            </IconButton>
          )}
        </div>
        {tabs.map((tab) => (
          <TabsContent key={tab} value={tab} className="m-0 min-h-0 flex-1">
            {panel(tab)}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
