import type { L } from "@kaiwen/ui-core"
import { Spinner } from "@kaiwen/ui"
import { examples } from "@kaiwen/ui-examples"
import { getItem } from "@kaiwen/ui-manifest"
import * as React from "react"

/** Previews for the Theme Studio. A scene lists catalog examples; a page or a mobile screen is shown as it is. */
interface SceneSpec {
  id: string
  title: L
  examples?: string[]
  page?: string
  screen?: string
}
const list: SceneSpec[] = [
  {
    id: "actions",
    title: ["Buttons and menus", "Düğmeler ve menüler"],
    examples: ["button", "icon-button", "split-button", "toggle-group", "dropdown-menu", "menubar", "badge"],
  },
  {
    id: "forms",
    title: ["Inputs and forms", "Girdiler ve formlar"],
    examples: [
      "field",
      "input-group",
      "select",
      "checkbox",
      "radio-group",
      "switch",
      "slider",
      "textarea",
      "form",
      "date-picker",
    ],
  },
  {
    id: "navigation",
    title: ["Navigation and tabs", "Gezinme ve sekmeler"],
    examples: [
      "tabs",
      "workspace-tabs",
      "breadcrumb",
      "pagination",
      "sidebar",
      "tree-view",
      "navigation-menu",
    ],
  },
  {
    id: "overlays",
    title: ["Dialogs and tooltips", "Pencereler ve ipuçları"],
    examples: ["dialog", "alert-dialog", "sheet", "drawer", "popover", "tooltip", "hover-card", "alert"],
  },
  {
    id: "data",
    title: ["Data", "Veri"],
    examples: ["data-table", "card", "item", "chart", "progress", "skeleton", "empty"],
  },
  {
    id: "audio",
    title: ["Audio", "Ses"],
    examples: [
      "waveform",
      "audio-player",
      "scrub-bar",
      "bar-visualizer",
      "voice-button",
      "transcript-viewer",
    ],
  },
  {
    id: "ai",
    title: ["AI", "Yapay zekâ"],
    examples: [
      "chat-message",
      "prompt-composer",
      "tool-call",
      "execution-plan",
      "agent-activity",
      "approval-request",
    ],
  },
  { id: "desktop", title: ["Desktop workspace", "Masaüstü çalışma alanı"], page: "notes-workspace" },
  { id: "chat-page", title: ["Chat page", "Sohbet sayfası"], page: "ai-chat" },
  { id: "admin-page", title: ["Dashboard page", "Pano sayfası"], page: "admin-dashboard" },
  { id: "settings-page", title: ["Settings page", "Ayarlar sayfası"], page: "settings-appearance" },
  { id: "mobile", title: ["Mobile home", "Mobil ana ekran"], screen: "mobile-home" },
  { id: "mobile-chat", title: ["Mobile chat", "Mobil sohbet"], screen: "mobile-chat" },
]
const lazy = new Map<string, React.ComponentType>()
const load = (id: string) => {
  if (!lazy.has(id)) lazy.set(id, React.lazy(examples[id]))
  return lazy.get(id)!
}
function Examples({ ids }: { ids: string[] }) {
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-8">
      {ids
        .filter((id) => examples[id])
        .map((id) => {
          const Component = load(id)
          return (
            <section key={id} className="min-w-0">
              <h2 className="text-muted-foreground mb-3 border-b pb-1.5 text-xs">
                {getItem(id)?.name ?? id}
              </h2>
              <div className="flex min-w-0 flex-wrap justify-center overflow-x-auto py-2 [&>*]:min-w-0">
                <React.Suspense fallback={<Spinner />}>
                  <Component />
                </React.Suspense>
              </div>
            </section>
          )
        })}
    </div>
  )
}
export const scenes = list.map((s) => ({
  ...s,
  src: s.screen ?? (s.page ? `page/${s.page}` : `scene/${s.id}`),
  Component: s.examples ? () => <Examples ids={s.examples!} /> : undefined,
}))
