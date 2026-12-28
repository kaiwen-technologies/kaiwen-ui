"use client"

import * as React from "react"
import { createSemanticStore, type SemanticStore, type SemanticStoreOptions } from "./store.ts"
import type {
  ActionRegistration,
  EventFilter,
  PageRegistration,
  SemanticNode,
  SemanticNodeInput,
} from "./types.ts"

interface Scope {
  store: SemanticStore
  parentId?: string
  pageId?: string
  windowId?: string
  workspaceId?: string
}
const SemanticContext = React.createContext<Scope | null>(null)

export interface SemanticUIProviderProps {
  children: React.ReactNode
  /** When false no store is created and every hook below becomes a no-op. */
  enabled?: boolean
  /** Bring your own store to share it with code outside React. */
  store?: SemanticStore
  options?: SemanticStoreOptions
  windowId?: string
}
export function SemanticUIProvider({ enabled = true, ...props }: SemanticUIProviderProps) {
  return enabled ? (
    <EnabledProvider {...props} />
  ) : (
    <SemanticContext value={null}>{props.children}</SemanticContext>
  )
}
function EnabledProvider({ children, store, options, windowId }: SemanticUIProviderProps) {
  const [own] = React.useState(() => store ?? createSemanticStore(options))
  const active = store ?? own
  const scope = React.useMemo(() => ({ store: active, windowId }), [active, windowId])
  return <SemanticContext value={scope}>{children}</SemanticContext>
}
/** The current store, or null when semantics are disabled. */
export const useSemanticStore = () => React.useContext(SemanticContext)?.store ?? null
export const useSemanticContext = () => React.useContext(SemanticContext)

export type UseSemanticNodeOptions = Omit<
  SemanticNode,
  | "schemaVersion"
  | "instanceId"
  | "parentId"
  | "pageId"
  | "windowId"
  | "workspaceId"
  | "componentType"
  | "role"
> & { componentType?: string; role?: string }

// Props that disappear between renders must not linger from the previous registration.
const cleared = {
  label: undefined,
  description: undefined,
  translationKey: undefined,
  definitionId: undefined,
  aliases: undefined,
  capabilities: undefined,
  actionIds: undefined,
  shortcuts: undefined,
  platform: undefined,
  metadata: undefined,
}

/** Registers the calling component. Returns its instance id and attributes for the rendered element. */
export function useSemanticNode(node: UseSemanticNodeOptions | null) {
  const scope = React.useContext(SemanticContext)
  const instanceId = React.useId()
  const latest = React.useRef<SemanticNodeInput | null>(null)
  const store = scope?.store
  // Registration happens in effects only, so abandoned concurrent renders leave no trace.
  React.useEffect(() => {
    latest.current =
      scope && node
        ? {
            ...node,
            instanceId,
            parentId: scope.parentId,
            pageId: scope.pageId,
            windowId: scope.windowId,
            workspaceId: scope.workspaceId,
          }
        : null
    if (latest.current) store?.updateNode(instanceId, { ...cleared, ...latest.current })
  })
  const id = node?.id
  React.useEffect(() => {
    if (!store || !latest.current) return
    return store.registerNode(latest.current)
  }, [store, instanceId, id])
  return { instanceId, props: store && node ? { "data-semantic-instance": instanceId } : {} }
}

export type SemanticPageProps = Omit<PageRegistration, "available" | "navigate"> & {
  children: React.ReactNode
}
/** Marks its children as the content of a page. Registers the page too, unless it already exists. */
export function SemanticPage({ children, ...page }: SemanticPageProps) {
  const scope = React.useContext(SemanticContext)
  const store = scope?.store
  const latest = React.useRef(page)
  React.useEffect(() => {
    latest.current = page
  })
  React.useEffect(() => {
    if (!store) return
    const unregister = store.getPage(page.id) ? undefined : store.registerPage(latest.current)
    const deactivate = store.activatePage(page.id)
    return () => {
      deactivate()
      unregister?.()
    }
  }, [store, page.id])
  const { instanceId } = useSemanticNode({
    id: page.id,
    role: "page",
    componentType: "page",
    label: page.title,
  })
  const next = React.useMemo(
    () => scope && { ...scope, pageId: page.id, parentId: instanceId },
    [scope, page.id, instanceId],
  )
  return <SemanticContext value={next}>{children}</SemanticContext>
}
/** Declares pages up front so the application tree covers routes that are not mounted. Pass a stable array. */
export function useSemanticPages(pages: readonly PageRegistration[]) {
  const store = useSemanticStore()
  React.useEffect(() => {
    if (!store) return
    const offs = pages.map((p) => store.registerPage(p))
    return () => offs.forEach((off) => off())
  }, [store, pages])
}

export interface SemanticRegionProps extends UseSemanticNodeOptions {
  children: React.ReactNode
}
/** Groups descendants under a named node without adding an element. */
export function SemanticRegion({ children, ...node }: SemanticRegionProps) {
  const scope = React.useContext(SemanticContext)
  const { instanceId } = useSemanticNode({ role: "region", componentType: "region", ...node })
  const next = React.useMemo(() => scope && { ...scope, parentId: instanceId }, [scope, instanceId])
  return <SemanticContext value={next}>{children}</SemanticContext>
}
/** Sets window/workspace identity for a subtree. */
export function SemanticScope({
  children,
  windowId,
  workspaceId,
}: {
  children: React.ReactNode
  windowId?: string
  workspaceId?: string
}) {
  const scope = React.useContext(SemanticContext)
  const next = React.useMemo(
    () =>
      scope && {
        ...scope,
        windowId: windowId ?? scope.windowId,
        workspaceId: workspaceId ?? scope.workspaceId,
      },
    [scope, windowId, workspaceId],
  )
  return <SemanticContext value={next}>{children}</SemanticContext>
}
/** Hides a subtree from the registry, e.g. for private content. */
export function SemanticBoundary({ children }: { children: React.ReactNode }) {
  return <SemanticContext value={null}>{children}</SemanticContext>
}

/** Registers an action while mounted. The latest callbacks are always used. */
export function useSemanticAction<P, R>(action: ActionRegistration<P, R> | null) {
  const scope = React.useContext(SemanticContext)
  const store = scope?.store
  const latest = React.useRef(action)
  React.useEffect(() => {
    latest.current = action
  })
  // Metadata changes re-register; callback identity does not.
  const metadata =
    action && JSON.stringify(action, (_, v: unknown) => (typeof v === "function" ? undefined : v))
  React.useEffect(() => {
    const a = latest.current
    if (!store || !a) return
    return store.registerAction<P, R>({
      ...a,
      pageId: a.pageId ?? (a.scope === "page" || a.scope === "component" ? scope?.pageId : undefined),
      available: () => latest.current?.available?.() ?? true,
      execute: (p, c) => latest.current!.execute(p, c),
      undo: a.undo && ((p, r) => latest.current?.undo?.(p, r)),
    })
  }, [store, scope?.pageId, metadata])
}

/** Subscribes to a derived value and re-renders only when it changes. Returns `fallback` when disabled. */
export function useSemanticSelector<T>(
  select: (store: SemanticStore) => T,
  fallback: T,
  options: { filter?: EventFilter; isEqual?: (a: T, b: T) => boolean } = {},
): T {
  const store = useSemanticStore()
  const cache = React.useRef<{ store: SemanticStore; revision: number; select: unknown; value: T } | null>(
    null,
  )
  const { isEqual = Object.is } = options
  const filterKey = JSON.stringify(options.filter ?? null)
  const subscribe = React.useCallback(
    (cb: () => void) =>
      store?.subscribe(cb, (JSON.parse(filterKey) as EventFilter | null) ?? undefined) ?? (() => {}),
    [store, filterKey],
  )
  const get = () => {
    if (!store) return fallback
    const c = cache.current
    const revision = store.getRevision()
    if (c && c.store === store && c.revision === revision && c.select === select) return c.value
    const value = select(store)
    const stable = c && c.store === store && isEqual(c.value, value) ? c.value : value
    cache.current = { store, revision, select, value: stable }
    return stable
  }
  return React.useSyncExternalStore(subscribe, get, get)
}
const selectTree = (s: SemanticStore) => s.getRuntimeTree()
const noNodes: never[] = []
export const useSemanticTree = () => useSemanticSelector(selectTree, noNodes)

export interface SemanticProps {
  semanticId?: string
  semanticLabel?: string
  /** Id of a registered action this control triggers. */
  semanticAction?: string
  semanticMetadata?: Record<string, unknown>
}
type Common = {
  disabled?: boolean | null
  "aria-label"?: string
  "aria-selected"?: unknown
  "aria-expanded"?: unknown
  children?: React.ReactNode
}

/**
 * Adds semantic* props to a component without changing it: `const Button = withSemantic(UIButton, { type: "Button", role: "button", definitionId: "button" })`.
 * Instances without a semanticId are rendered untouched and not registered.
 */
export function withSemantic<P extends object>(
  Component: React.ComponentType<P>,
  definition: { type: string; role: string; definitionId?: string; platform?: string },
) {
  function Registered({
    semantic,
    component,
  }: {
    semantic: SemanticProps & { semanticId: string }
    component: P
  }) {
    const p = component as Common
    const { props } = useSemanticNode({
      id: semantic.semanticId,
      componentType: definition.type,
      role: definition.role,
      definitionId: definition.definitionId,
      platform: definition.platform,
      label:
        semantic.semanticLabel ??
        p["aria-label"] ??
        (typeof p.children === "string" ? p.children : undefined),
      actionIds: semantic.semanticAction ? [semantic.semanticAction] : undefined,
      state: {
        enabled: !p.disabled,
        ...(typeof p["aria-selected"] === "boolean" ? { selected: p["aria-selected"] } : {}),
        ...(typeof p["aria-expanded"] === "boolean" ? { expanded: p["aria-expanded"] } : {}),
      },
      metadata: semantic.semanticMetadata,
    })
    return <Component {...component} {...props} />
  }
  function Semantic({
    semanticId,
    semanticLabel,
    semanticAction,
    semanticMetadata,
    ...rest
  }: P & SemanticProps) {
    const enabled = React.useContext(SemanticContext) !== null
    const component = rest as unknown as P
    return enabled && semanticId ? (
      <Registered
        semantic={{ semanticId, semanticLabel, semanticAction, semanticMetadata }}
        component={component}
      />
    ) : (
      <Component {...component} />
    )
  }
  Semantic.displayName = `Semantic(${definition.type})`
  return Semantic
}
