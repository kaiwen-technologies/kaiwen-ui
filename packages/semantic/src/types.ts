export const SCHEMA_VERSION = 1

export interface SemanticState {
  mounted?: boolean
  visible?: boolean
  enabled?: boolean
  focused?: boolean
  selected?: boolean
  expanded?: boolean
  loading?: boolean
  readOnly?: boolean
}

/** Serializable description of one registered component instance. Never contains callbacks, elements or handles. */
export interface SemanticNode {
  schemaVersion: number
  /** Stable, app-defined id such as "document.save". Several instances may share it. */
  id: string
  /** Unique per mounted instance. */
  instanceId: string
  /** Component Intelligence id, e.g. "button". */
  definitionId?: string
  /** instanceId of the closest registered ancestor. */
  parentId?: string
  pageId?: string
  windowId?: string
  workspaceId?: string
  componentType: string
  role: string
  label?: string
  description?: string
  translationKey?: string
  aliases?: string[]
  platform?: string
  capabilities?: string[]
  actionIds?: string[]
  shortcuts?: string[]
  state?: SemanticState
  metadata?: Record<string, unknown>
}
export type SemanticNodeInput = Omit<SemanticNode, "schemaVersion" | "componentType" | "role"> & {
  componentType?: string
  role?: string
}

export type PageKind =
  "application" | "window" | "workspace" | "group" | "page" | "settings" | "panel" | "feature"
/** Logical destination. Registered statically, so it exists even when nothing is mounted. */
export interface PageDefinition {
  id: string
  title: string
  kind?: PageKind
  parentId?: string
  /** May contain parameters, e.g. "/docs/:id". */
  route?: string
  description?: string
  translationKey?: string
  aliases?: string[]
  keywords?: string[]
  capabilities?: string[]
  permissions?: string[]
  order?: number
}
export interface PageRegistration extends PageDefinition {
  available?: () => boolean
  navigate?: (params?: Record<string, string>) => void | Promise<void>
}
export interface ApplicationTreeNode extends PageDefinition {
  available: boolean
  navigable: boolean
  active: boolean
  children: ApplicationTreeNode[]
}
export interface RuntimeTreeNode extends SemanticNode {
  children: RuntimeTreeNode[]
}

/** Any validator implementing Standard Schema v1 (Zod, Valibot, ArkType, ...). */
export interface StandardSchema<T = unknown> {
  "~standard": {
    version: 1
    vendor: string
    validate(
      value: unknown,
    ):
      | { value: T; issues?: undefined }
      | { issues: readonly { message: string }[] }
      | Promise<{ value: T; issues?: undefined } | { issues: readonly { message: string }[] }>
  }
}

export type ActionScope = "application" | "window" | "workspace" | "page" | "component"
export type ActionEffect = "none" | "read" | "write" | "destructive"
export interface ActionMetadata {
  id: string
  label: string
  description?: string
  translationKey?: string
  aliases?: string[]
  keywords?: string[]
  category?: string
  scope?: ActionScope
  nodeId?: string
  pageId?: string
  windowId?: string
  shortcuts?: string[]
  permissions?: string[]
  /** Human- and machine-readable parameter description, e.g. JSON Schema. Informational only. */
  parametersDescription?: Record<string, unknown>
  resultDescription?: Record<string, unknown>
  effect?: ActionEffect
  confirm?: boolean
  /** Must be true before external callers (agents, bridges, automation) may see or run the action. */
  exposed?: boolean
  timeoutMs?: number
}
export interface ActionContext {
  signal: AbortSignal
  source: ActionSource
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- registry holds heterogeneous actions
export interface ActionRegistration<P = any, R = unknown> extends ActionMetadata {
  parameters?: StandardSchema<P>
  available?: () => boolean
  execute: (params: P, context: ActionContext) => R | Promise<R>
  /** Implement only when the effect can really be reversed. */
  undo?: (params: P, result: R) => void | Promise<void>
}
export interface ActionInfo extends ActionMetadata {
  available: boolean
  undoable: boolean
  running: number
}

/** "user", "shortcut" and "menu" are trusted UI. "automation" and "external" are not. */
export interface ActionSource {
  type: "user" | "shortcut" | "menu" | "voice" | "automation" | "external"
  id?: string
}
export type ActionErrorCode =
  | "not-found"
  | "unavailable"
  | "forbidden"
  | "invalid-parameters"
  | "confirmation-required"
  | "declined"
  | "timeout"
  | "failed"
export type ActionResult<R = unknown> =
  | { status: "success"; executionId: string; value: R; undo?: () => Promise<void> }
  | { status: "cancelled"; executionId: string }
  | { status: "error"; executionId: string; code: ActionErrorCode; message: string }

export type SemanticEvent =
  | { type: "page.registered" | "page.unregistered" | "page.activated" | "page.deactivated"; pageId: string }
  | { type: "node.registered" | "node.updated" | "node.removed"; nodeId: string; instanceId: string }
  | { type: "focus.changed" | "selection.changed"; instanceId: string | null }
  | { type: "action.registered" | "action.unregistered"; actionId: string }
  | {
      type: "action.started" | "action.completed" | "action.cancelled"
      actionId: string
      executionId: string
      source: ActionSource["type"]
      durationMs?: number
    }
  | {
      type: "action.failed"
      actionId: string
      executionId: string
      source: ActionSource["type"]
      code: ActionErrorCode
      durationMs?: number
    }
  | { type: "duplicate"; kind: "page" | "action" | "node"; id: string }
export type TimedEvent = SemanticEvent & { at: number; sequence: number }
export interface EventFilter {
  types?: readonly SemanticEvent["type"][]
  /** Matches a page, node, instance or action id. */
  id?: string
}
