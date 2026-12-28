/** Facts that cannot be read from source: category and description. JSDoc on the component wins over `description`. */
export const uiMeta: Record<string, [category: string, description: string]> = {
  accordion: ["disclosure", "Stacked sections that expand one at a time or together."],
  "alert-dialog": ["overlay", "Asks for a decision before an action that is hard to undo."],
  alert: ["feedback", "Inline message about the current page or task."],
  "aspect-ratio": ["layout", "Keeps media at a fixed ratio while it scales."],
  attachment: ["ai", "File attached to a message, with upload state."],
  avatar: ["display", "Picture or initials of a person or workspace."],
  badge: ["display", "Short status or category label."],
  breadcrumb: ["navigation", "Path from the root to the current page."],
  bubble: ["ai", "Message surface for conversations."],
  "button-group": ["actions", "Joins related buttons into one control."],
  button: ["actions", "Starts an action."],
  calendar: ["forms", "Month grid for picking a date or range."],
  card: ["layout", "Bordered container for one self-contained subject."],
  carousel: ["display", "Horizontally or vertically paged content."],
  chart: ["data", "Themed container, tooltip and legend for Recharts."],
  checkbox: ["forms", "Turns an option on or off, with a mixed state."],
  "code-block": ["display", "Code with header, line numbers and copy."],
  collapsible: ["disclosure", "One region that opens and closes."],
  combobox: ["forms", "Text field with a filterable list of options."],
  command: ["navigation", "Searchable list of commands."],
  "context-menu": ["overlay", "Menu opened with the secondary button or a long press."],
  "copy-button": ["actions", "Copies text and confirms it."],
  "data-table": ["data", "Sortable, filterable and selectable table with pagination."],
  "date-picker": ["forms", "Date field that opens a calendar."],
  dialog: ["overlay", "Window above the page that takes focus."],
  direction: ["utility", "Sets reading direction for primitives."],
  drawer: ["overlay", "Panel that slides in and can be dragged away."],
  "dropdown-menu": ["overlay", "Menu of actions opened by a button."],
  empty: ["feedback", "Explains an empty area and offers a next step."],
  field: ["forms", "Label, control, description and error as one unit."],
  form: ["forms", "React Hook Form bindings for fields."],
  "hover-card": ["overlay", "Preview shown when a link is hovered or focused."],
  "icon-button": ["actions", "Square button with an icon and a required accessible name."],
  "input-group": ["forms", "Input with attached text, icons or buttons."],
  "input-otp": ["forms", "One-time code entry with a slot per character."],
  input: ["forms", "Single-line text field."],
  item: ["display", "Row with media, text and actions."],
  kbd: ["display", "Keyboard key or combination."],
  "kaiwen-logo": ["display", "The Kaiwen mark in the current text color. Its height follows the class name."],
  label: ["forms", "Name of a form control."],
  marker: ["ai", "Separates parts of a conversation, such as days or unread messages."],
  menubar: ["navigation", "Row of menus as in desktop applications."],
  "message-scroller": [
    "ai",
    "Keeps a conversation scrolled to the newest message until the reader scrolls away.",
  ],
  message: ["ai", "Layout of one message with avatar, content and actions."],
  "native-select": ["forms", "Styled browser select."],
  "navigation-menu": ["navigation", "Site navigation with expandable panels."],
  pagination: ["navigation", "Links to the pages of a long list."],
  popover: ["overlay", "Small floating panel anchored to a control."],
  progress: ["feedback", "How much of a task is complete."],
  questionnaire: ["ai", "Step-by-step questions an assistant asks the user."],
  "radio-group": ["forms", "One choice from a short visible list."],
  resizable: ["layout", "Panels with draggable dividers."],
  "scroll-area": ["layout", "Scroll container with unobtrusive scrollbars."],
  select: ["forms", "One choice from a list that opens on demand."],
  separator: ["layout", "Thin line between groups."],
  sheet: ["overlay", "Dialog attached to an edge of the window."],
  sidebar: ["navigation", "Collapsible application sidebar with groups and menus."],
  skeleton: ["feedback", "Placeholder in the shape of loading content."],
  slider: ["forms", "Picks a number or range along a track."],
  sonner: ["feedback", "Short notifications in a corner of the window."],
  spinner: ["feedback", "Indicates work without a known duration."],
  "split-button": ["actions", "Primary action with a menu of alternatives."],
  switch: ["forms", "Turns a setting on or off at once."],
  table: ["data", "Rows and columns with semantic markup."],
  tabs: ["navigation", "Switches between views in the same place."],
  textarea: ["forms", "Multi-line text field that grows with its content."],
  "toggle-group": ["actions", "Set of toggles with single or multiple selection."],
  toggle: ["actions", "Button that stays pressed."],
  tooltip: ["overlay", "Name or hint for a control on hover and focus."],
  trace: ["ai", "Expandable steps of reasoning and tool use."],
  typography: ["display", "Text in one of the approved type styles."],
  "audio-player": ["audio", "Player state, button, progress, time and speed for an audio element."],
  "bar-visualizer": ["audio", "Frequency bars that react to a stream or an agent state."],
  "live-waveform": ["audio", "Waveform of live microphone input."],
  matrix: ["audio", "Dot matrix for levels, digits and small animations."],
  orb: ["audio", "Animated sphere that reflects voice activity."],
  "scrub-bar": ["audio", "Seek bar with progress, thumb and time labels."],
  "transcript-viewer": ["audio", "Highlights words of a transcript as audio plays."],
  "voice-button": ["audio", "Record button with idle, recording, processing and result states."],
  waveform: ["audio", "Canvas waveform for static, scrolling and recorded levels."],
  response: ["ai", "Streaming Markdown answer."],
  icon: ["display", "Lucide icon that takes its size and color from classes."],
  "native-only-animated-view": [
    "utility",
    "Animates on iOS and Android, and renders a plain view on the web.",
  ],
  text: ["display", "Text that inherits its style from the surrounding component."],
}
export const fileCategories: Record<string, string> = {
  "desktop/window": "window",
  "desktop/adapter": "window",
  "desktop/tauri": "window",
  "desktop/electron": "window",
  "desktop/shortcuts": "keyboard",
  "desktop/layout-state": "workspace",
  "desktop/workspace": "workspace",
  "desktop/panels": "panels",
  "desktop/tree": "navigation",
  "web/ai": "ai",
  "web/audio": "audio",
  "web/theme": "theme",
  "web/hooks": "utility",
  "native/mobile/navigation": "navigation",
  "native/mobile/overlays": "overlay",
  "native/mobile/lists": "display",
  "native/mobile/forms": "forms",
  "native/mobile/media": "audio",
  "native/mobile/ai": "ai",
  "native/theme": "theme",
  "templates/layouts": "layout",
  "templates/blocks/navigation": "navigation",
  "templates/blocks/forms": "forms",
  "templates/blocks/settings": "settings",
  "templates/blocks/ai": "ai",
  "templates/blocks/audio": "audio",
  "templates/blocks/data": "data",
  "templates/blocks/system": "system",
  "templates/blocks/code": "display",
  "templates/adapters": "adapters",
  semantic: "semantic",
  core: "core",
  inspector: "developer",
}
/** Expectations a consumer must meet, by category or id. Behavior itself is covered by tests. */
export const accessibility: Record<string, string[]> = {
  "icon-button": ["`label` is required and becomes the accessible name."],
  button: ["Icon-only buttons need `aria-label`; prefer IconButton."],
  dialog: ["Always render DialogTitle; hide it visually if the design has none."],
  sheet: ["Always render SheetTitle."],
  drawer: ["Always render DrawerTitle."],
  "alert-dialog": ["State the consequence in AlertDialogDescription."],
  slider: ["Pass `aria-label` or `aria-labelledby`; it is applied to each thumb."],
  input: ["Pair with FieldLabel or `aria-label`."],
  textarea: ["Pair with FieldLabel or `aria-label`."],
  select: ["Name the trigger with a label."],
  checkbox: ["Pair with a label through `id` and `htmlFor`."],
  switch: ["Pair with a label through `id` and `htmlFor`."],
  "radio-group": ["Name the group with `aria-label` or a legend."],
  "toggle-group": ["Name the group with `aria-label`."],
  progress: ["Pass `aria-label`."],
  avatar: ["Give AvatarImage an `alt`, or mark it decorative with an empty one."],
  tooltip: ["Never the only source of essential information."],
  table: ["Name the table with `aria-label` or a caption."],
  "tree-view": ["`label` names the tree. Arrow keys, Home, End, F2 and typing are handled."],
  "workspace-tabs": ["Pass `panelId` and give the panel that id."],
  "dock-panel": ["The resize handle is keyboard operable."],
  chart: ["Offer the same data as text or a table."],
}
const table = `
accessibility-panel|Runs axe on the page and lists each finding with its element.
account-menu|Signed-in person with profile, settings and sign-out.
account-switcher|Chooses between signed-in accounts.
actions-panel|Registered semantic actions with their permission and confirmation rules.
activity-bar-layout|Workspace whose sidebar is chosen from an icon bar.
activity-feed|Recent events with person, text and relative time.
agent-activity-panel|Agents, plan and recent events in one column.
agent-configuration-panel|Edits the name, instructions, tools and approval rule of an agent.
agent-selector|Chooses the agent that answers.
agent-status|Run status of one agent, with name and detail.
agent-tree|Agents and their sub-agents with live status.
api-key-form|Connects a provider with a key that is shown once.
application-header|Bar with brand, content and actions.
application-panel|Pages and regions registered by the application.
approval-request|Asks a person to allow or deny an action.
artifact-panel|Generated file with title, kind and actions.
artifact-preview|Frame around a generated file or view.
attachment-preview|Attached file with name, detail and removal.
audio-file-list|Selectable recordings with duration and size.
audio-file-preview|One audio file as a compact row.
audio-playback-panel|Waveform, timeline, speed and volume for one track.
audio-recorder|Records from the microphone after an explicit press.
audio-settings|Microphone and speaker choice as settings rows.
audit-log|Who did what, when, and whether it was allowed.
audit-panel|Shared list for design and accessibility findings.
authentication-layout|Centered column for sign-in pages with room for a brand.
bottom-panel|Resizable panel at the bottom edge.
breadcrumb-bar|Path of the open document, for desktop windows.
breadcrumb-navigation|Breadcrumbs that shorten long paths into a menu.
centered-form-layout|Places one form in the middle of the page.
chart-panel|Titled chart with an equivalent table.
chat-composer|Prompt field with attachments, tools and a stop button.
chat-history|Earlier conversations grouped by day.
chat-panel|Conversation, composer and error recovery for one chat.
close-button|Closes the window through the active adapter.
collapsible-panel|Panel that collapses to an edge.
command-palette|Searches and runs application commands from the keyboard.
compact-utility-window|Small window for a single quick task.
connection-panel|Endpoints with connection state and reconnect.
connection-status|Online, offline or connecting, as text and color.
context-usage|How much of the context window is used.
conversation-controls|Copy, regenerate and branch actions under an answer.
cost-indicator|Cost of a run in the active locale's format.
design-panel|Lists styles that bypass tokens on the current page.
device-selection-panel|Chooses the microphone and speaker.
diagnostics-panel|Runs checks and reports each result.
dictation-input|Text area that also accepts speech.
download-queue|Transfers with progress, pause, resume and retry.
dual-sidebar-layout|Workspace with sidebars on both sides.
editor-workspace|Files, tabs and an editor area.
empty-state-panel|Localized empty state with one action.
error-recovery-panel|Explains a failure, offers a retry and shows details on request.
events-panel|Stream of semantic events for debugging.
execution-plan|Steps an agent will take, with progress.
file-attachment|File chip with upload state and removal.
file-tree|Files and folders with rename and drag-to-move.
filter-toolbar|Search field, filters and actions above a list.
floating-toolbar|Toolbar that floats above content.
fullscreen-workspace|Edge-to-edge work area with a slim toolbar.
inline-rename|Text that turns into a field to rename an item.
inspector-panel|Side panel for details of the selection.
inspector-workspace|Workspace with a details panel at the end side.
language-settings|Language choice with a sample of local formats.
locale-provider|Supplies language, direction, messages and formatters.
login-form|Email and password with validation.
main|The page's main landmark, or a plain element inside Embedded.
maximize-button|Maximizes the window.
metric-group|Titled row of figures.
mic-selector|Chooses a microphone after permission is granted.
minimize-button|Minimizes the window.
mobile-header|Header with a menu for narrow windows.
model-configuration-panel|Model, temperature, output length and streaming.
model-selector|Chooses a model from grouped options.
native/action-sheet|List of actions that rises from the bottom edge.
native/app-header|Top bar with title and actions.
native/audio-recorder|Records through a recorder adapter, with levels and time.
native/bottom-tab-bar|Main destinations at the bottom edge.
native/chat-composer|Message field with attach, voice, send and stop.
native/floating-action-button|One primary action above the content.
native/form-field|Label, control, hint and error as one unit.
native/list-item|Pressable row with icon, text and trailing content.
native/message-bubble|One chat message with its status.
native/navigation-header|Header with a back button that follows reading direction.
native/search-bar|Search field with clear and cancel.
native/section-list|Grouped rows with section titles.
native/segmented-control|Switches between a few views.
native/status-indicator|Status as text, icon and color.
native/top-tabs|Tabs under the header.
note|Short explanatory text inside the inspector.
notification-center|All and unread notifications with dismissal.
notification-settings|Topics by channel as a grid of checkboxes.
otp-form|One-time code with validation.
outline-tree|Headings of a document as a tree.
page-header|Page title, description and actions.
panel-actions|Aligns actions to the end of a panel header.
panel-header|Title and actions of a panel.
panel-toolbar|Compact row of tools inside a panel.
password-form|New password with confirmation.
password-input|Password field that can reveal its value.
performance-panel|Render counts and durations of profiled trees.
permission-settings|Allow, ask or block for each capability.
primary-sidebar|Sidebar at the start side.
profile-form|Name, email and bio.
prompt-composer|Growing prompt field with attachments, tools, send and stop.
properties-panel|Grouped properties of the selection.
provider-selector|Chooses an AI provider.
recording-indicator|Shows that recording is active, with elapsed time.
recording-panel|Recorder with a short explanation of microphone use.
registration-form|Creates an account with accepted terms.
restore-button|Restores a maximized window.
runtime-panel|Live tree of registered semantic nodes.
search-form|Search field with a clear button.
search-results|Matches with highlighted words.
secondary-sidebar|Sidebar at the end side.
semantic-ui-provider|Turns on optional semantic registration for its children.
settings-group|Titled group of settings.
settings-list|Renders settings from a specification.
settings-navigation|Settings pages by group.
settings-search|Search field for all settings.
settings-section|One settings page with title and description.
shortcut|Keyboard shortcut in the notation of the platform.
shortcut-recorder|Records a shortcut from the keyboard.
sidebar-item|Row in a sidebar with icon and trailing content.
sidebar-section|Collapsible group in a sidebar.
single-sidebar-layout|Workspace with one sidebar.
source-list|Sources used for an answer.
speaker-selector|Chooses an audio output.
speech-status|Connecting, listening, processing or speaking.
status-bar|Thin bar at the bottom of a window.
status-bar-item|Text or button in the status bar.
tabbed-workspace|Workspace centered on document tabs.
task-progress|Named task with progress and status.
terminal-workspace|Workspace with an open bottom panel.
theme-provider|Applies theme, density, contrast and motion, and stores the choice.
token-usage|Input, output and cached tokens.
tokens-panel|Design tokens with their current values.
tool-call|Tool name, status, input and output.
tool-execution-panel|Pending approvals above recent tool calls.
tool-result|Output of a tool as text, data or an element.
top-navigation-layout|Page with site navigation at the top.
tree-context-menu|Menu for a tree item.
tree-indent|Guides that show the depth of a tree item.
virtual-tree|Tree that renders only visible rows.
voice-activity-indicator|Reacts to the current voice level.
voice-picker|Searchable list of voices with previews.
volume-control|Volume slider with mute.
window-drag-region|Area that moves the window.
window-frame|Outer surface of a desktop window.
window-provider|Connects window controls to Tauri, Electron or a preview.
window-state-indicator|Shows whether the window is active, maximized or full screen.
window-titlebar|Title bar with controls placed by platform.
workspace-menu|Switches between workspaces.
workspace-switcher|Current workspace with a list of others.
`
export const itemMeta: Record<string, string> = Object.fromEntries(
  table
    .trim()
    .split("\n")
    .map((l) => l.split("|") as [string, string]),
)
