import type { ReactNode } from "react"

/**
 * How much room an example gets in the docs, the preview frames and Storybook.
 * `fit` keeps its own size, `narrow` is a form or list column, `wide` takes the whole width,
 * `fill` is a whole window or page, edge to edge. Everything else gets a comfortable column.
 */
export type StageSize = "fit" | "narrow" | "medium" | "wide" | "fill"

const ids = (s: string) => s.trim().split(/\s+/)
const sizes: [StageSize, string[]][] = [
  [
    "fit",
    ids(`
      account-menu agent-selector agent-status alert-dialog avatar badge breadcrumb breadcrumb-bar breadcrumb-navigation button
      button-group calendar checkbox close-button combobox command-palette connection-status context-usage
      conversation-branch conversation-controls copy-button cost-indicator date-picker dialog drawer dropdown-menu
      floating-toolbar hover-card icon-button input-otp inline-rename kbd live-captions locale-provider matrix maximize-button menubar
      mic-selector audio-device-selector minimize-button model-selector msg multi-agent-status native-select
      navigation-menu note option-selector orb pagination playback-controls popover provider-selector quick-switcher
      radio-group reasoning-summary recording-indicator restore-button search-highlight select separator sheet shimmering-text shortcut
      shortcut-recorder sonner speaker-selector speech-status spinner split-button status-icon switch theme-provider
      theme-scope kaiwen-logo setting-control voice-input voice-selection-panel toggle toggle-group token-usage tooltip top-navigation tree-indent voice-activity-indicator voice-button
      window-controls window-menu window-state-indicator
    `),
  ],
  [
    "narrow",
    ids(`
      account-switcher activity-bar api-key-form artifact-preview aspect-ratio attachment attachment-preview
      audio-file-preview card carousel chat-history collapsible conversation-list file-attachment file-tree
      file-upload-form global-search icon-sidebar input input-group inspector-panel item label login-form
      managed-item otp-form outline-tree password-form password-input permission-prompt primary-sidebar profile-form
      progress properties-panel property-grid registration-form ribbon scroll-area search-form
      secondary-sidebar settings-navigation sidebar-item sidebar-section skeleton slider source-list task-progress
      textarea tree-context-menu tree-view virtual-tree voice-picker volume-control workspace-menu workspace-switcher
    `),
  ],
  [
    "wide",
    ids(`
      agent-activity-panel application-header application-sidebar audit-log bottom-panel chart-panel collapsible-panel
      collapsible-sidebar connection-panel data-table desktop-toolbar dock-panel filter-toolbar inspector metric-group
      multi-level-navigation notification-settings page-header panel-tabs prompt-editor resizable sidebar split-pane
      statistics-row status-bar status-bar-item table waveform-panel window-frame window-provider window-titlebar
      workspace-tabs
    `),
  ],
  [
    "fill",
    ids(`
      activity-bar-layout application-shell authentication-layout centered-form-layout dashboard-layout desktop-app-shell
      documentation-layout dual-sidebar-layout editor-workspace fullscreen-workspace inspector-workspace
      knowledge-workspace master-detail-layout multi-panel-workspace responsive-panels settings-window-layout
      sidebar-application-layout single-sidebar-layout split-screen-layout tabbed-workspace terminal-workspace
      top-navigation-layout workspace-shell
    `),
  ],
]
const byId = new Map(sizes.flatMap(([size, list]) => list.map((id) => [id, size] as const)))
export const stageOf = (id: string): StageSize => byId.get(id) ?? "medium"

/** Open over the page, so a small preview window needs height for them. */
const overlays = new Set(
  ids(`
    alert-dialog dialog sheet drawer popover hover-card dropdown-menu context-menu menubar navigation-menu select combobox
    date-picker command-palette quick-switcher sonner split-button agent-selector model-selector provider-selector
    option-selector voice-picker workspace-switcher account-switcher account-menu workspace-menu global-search
    voice-selection-panel mobile-header
  `),
)
/** Whether the preview should be as tall as the device it is shown in. */
export const needsHeight = (id: string) => stageOf(id) === "fill" || overlays.has(id)

const width: Record<StageSize, string> = {
  fit: "flex w-full flex-wrap justify-center",
  narrow: "mx-auto w-full max-w-sm [&>*]:mx-auto",
  medium: "mx-auto w-full max-w-xl [&>*]:mx-auto",
  wide: "w-full",
  fill: "h-full w-full",
}
/** Gives an example a definite width, which components that follow their container need. */
export const Stage = ({ id, children }: { id: string; children: ReactNode }) => (
  <div data-stage={stageOf(id)} className={`min-w-0 ${width[stageOf(id)]}`}>
    {children}
  </div>
)
