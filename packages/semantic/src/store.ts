import { isValidId, sanitizeMetadata, type SanitizeOptions } from "./sanitize.ts"
import {
  SCHEMA_VERSION,
  type ActionErrorCode,
  type ActionInfo,
  type ActionRegistration,
  type ActionResult,
  type ActionSource,
  type ApplicationTreeNode,
  type EventFilter,
  type PageRegistration,
  type RuntimeTreeNode,
  type SemanticEvent,
  type SemanticNode,
  type SemanticNodeInput,
  type PageDefinition,
  type SemanticState,
  type TimedEvent,
} from "./types.ts"

export interface SemanticStoreOptions {
  /** Kept events. 0 disables history. */
  historyLimit?: number
  sanitize?: SanitizeOptions
  /** Permissions the current user holds; actions and pages listing others are refused. */
  hasPermission?: (permission: string) => boolean
  /** Final say per call. Runs after availability and permission checks. */
  authorize?: (action: ActionInfo, source: ActionSource) => boolean | Promise<boolean>
  /** Asks the user. Without it, actions that need confirmation are refused. */
  confirm?: (action: ActionInfo, params: unknown, source: ActionSource) => boolean | Promise<boolean>
}
export interface NodeQuery {
  id?: string
  role?: string
  componentType?: string
  capability?: string
  pageId?: string
  windowId?: string
  state?: Partial<SemanticState>
}
export interface ActionQuery {
  pageId?: string
  nodeId?: string
  windowId?: string
  scope?: ActionInfo["scope"]
  available?: boolean
  exposed?: boolean
}
export interface ExecuteOptions {
  source?: ActionSource
  signal?: AbortSignal
}

const untrusted = (s: ActionSource) => s.type === "external" || s.type === "automation"
const same = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true
  if (typeof a !== "object" || typeof b !== "object" || !a || !b || Array.isArray(a) !== Array.isArray(b))
    return false
  const [ka, kb] = [Object.keys(a), Object.keys(b)]
  return (
    ka.length === kb.length &&
    ka.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  )
}
const defined = <T extends object>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T

class Index {
  private map = new Map<string, Set<string>>()
  add(key: string | undefined, id: string) {
    if (key === undefined) return
    let set = this.map.get(key)
    if (!set) this.map.set(key, (set = new Set()))
    set.add(id)
  }
  remove(key: string | undefined, id: string) {
    if (key === undefined) return
    const set = this.map.get(key)
    set?.delete(id)
    if (set && !set.size) this.map.delete(key)
  }
  get(key: string): ReadonlySet<string> {
    return this.map.get(key) ?? empty
  }
}
const empty: ReadonlySet<string> = new Set()
const ROOT = "\0root"

/**
 * Framework-free registry for one application scope. Create one per app; scopes never share state.
 * Mutations are synchronous. Subscribers are notified once per microtask with the batched events.
 */
export function createSemanticStore(options: SemanticStoreOptions = {}) {
  const historyLimit = options.historyLimit ?? 200
  const nodes = new Map<string, SemanticNode>()
  const index = {
    id: new Index(),
    role: new Index(),
    type: new Index(),
    capability: new Index(),
    page: new Index(),
    parent: new Index(),
  }
  // Later registrations shadow earlier ones and restore them when removed.
  const pages = new Map<string, PageRegistration[]>()
  const actions = new Map<string, ActionRegistration[]>()
  const running = new Map<string, Set<AbortController>>()
  const activePages: string[] = []
  let focused: string | null = null
  let revision = 0
  let sequence = 0
  let executions = 0
  let history: TimedEvent[] = []
  let queue: TimedEvent[] = []
  const subscribers = new Set<{ filter?: EventFilter; notify: (events: TimedEvent[]) => void }>()

  const eventIds = (e: SemanticEvent) =>
    Object.entries(e)
      .filter(([k]) => /id$/i.test(k))
      .map(([, v]) => v as unknown)
  const matches = (e: SemanticEvent, f?: EventFilter) =>
    !f || ((!f.types || f.types.includes(e.type)) && (!f.id || eventIds(e).includes(f.id)))
  function flush() {
    const batch = queue
    queue = []
    for (const s of [...subscribers]) {
      const own = s.filter ? batch.filter((e) => matches(e, s.filter)) : batch
      if (own.length) s.notify(own)
    }
  }
  function emit(event: SemanticEvent) {
    revision++
    const timed = { ...event, at: Date.now(), sequence: ++sequence } as TimedEvent
    if (historyLimit > 0) {
      history.push(timed)
      // Trim in chunks: shifting one element per event would be quadratic.
      if (history.length > historyLimit * 2) history = history.slice(-historyLimit)
    }
    if (!subscribers.size) return
    queue.push(timed)
    if (queue.length === 1) queueMicrotask(flush)
  }

  const indexNode = (n: SemanticNode, op: "add" | "remove") => {
    index.id[op](n.id, n.instanceId)
    index.role[op](n.role, n.instanceId)
    index.type[op](n.componentType, n.instanceId)
    index.page[op](n.pageId, n.instanceId)
    index.parent[op](n.parentId ?? ROOT, n.instanceId)
    n.capabilities?.forEach((c) => index.capability[op](c, n.instanceId))
  }
  const build = (input: SemanticNodeInput): SemanticNode => {
    if (!isValidId(input.id)) throw new Error(`Invalid semantic id: ${JSON.stringify(input.id)}`)
    return defined({
      ...input,
      schemaVersion: SCHEMA_VERSION,
      componentType: input.componentType ?? "custom",
      role: input.role ?? "generic",
      state: {
        mounted: true,
        ...(input.state && defined(input.state)),
        ...(focused === input.instanceId ? { focused: true } : {}),
      },
      metadata: sanitizeMetadata(input.metadata, options.sanitize),
    })
  }

  /** Latest registration per instance, so a late cleanup cannot remove its successor. */
  const owners = new Map<string, symbol>()
  function registerNode(input: SemanticNodeInput) {
    const node = build(input)
    const owner = Symbol()
    owners.set(node.instanceId, owner)
    const previous = nodes.get(node.instanceId)
    if (previous) {
      emit({ type: "duplicate", kind: "node", id: node.id })
      indexNode(previous, "remove")
    }
    nodes.set(node.instanceId, node)
    indexNode(node, "add")
    emit({ type: "node.registered", nodeId: node.id, instanceId: node.instanceId })
    return () => {
      if (owners.get(node.instanceId) === owner) unregisterNode(node.instanceId)
    }
  }
  function unregisterNode(instanceId: string) {
    const node = nodes.get(instanceId)
    if (!node) return
    nodes.delete(instanceId)
    owners.delete(instanceId)
    indexNode(node, "remove")
    emit({ type: "node.removed", nodeId: node.id, instanceId })
    if (focused === instanceId) reportFocus(null)
  }
  /** Merges a patch. Does nothing, and notifies nobody, when the result is unchanged. */
  function updateNode(instanceId: string, patch: Partial<Omit<SemanticNodeInput, "instanceId">>) {
    const previous = nodes.get(instanceId)
    if (!previous) return
    const next = build({ ...previous, ...patch, state: { ...previous.state, ...patch.state }, instanceId })
    if (same(previous, next)) return
    indexNode(previous, "remove")
    nodes.set(instanceId, next)
    indexNode(next, "add")
    emit({ type: "node.updated", nodeId: next.id, instanceId })
    if (!!previous.state?.selected !== !!next.state?.selected)
      emit({ type: "selection.changed", instanceId: next.state?.selected ? instanceId : null })
  }
  function reportFocus(instanceId: string | null) {
    if (focused === instanceId) return
    const previous = focused
    focused = instanceId
    if (previous) updateNode(previous, { state: { focused: false } })
    if (instanceId) updateNode(instanceId, { state: { focused: true } })
    emit({ type: "focus.changed", instanceId })
  }

  function register<T extends { id: string }>(map: Map<string, T[]>, kind: "page" | "action", item: T) {
    if (!isValidId(item.id)) throw new Error(`Invalid ${kind} id: ${JSON.stringify(item.id)}`)
    const stack = map.get(item.id) ?? []
    if (stack.length) emit({ type: "duplicate", kind, id: item.id })
    map.set(item.id, [...stack, item])
    return () => {
      const rest = [...(map.get(item.id) ?? [])]
      // One entry only: the same object can be registered twice.
      const at = rest.lastIndexOf(item)
      if (at >= 0) rest.splice(at, 1)
      if (rest.length) map.set(item.id, rest)
      else map.delete(item.id)
    }
  }
  function registerPage(page: PageRegistration) {
    const off = register(pages, "page", page)
    emit({ type: "page.registered", pageId: page.id })
    let done = false
    return () => {
      if (done) return
      done = true
      const before = pages.get(page.id)?.at(-1)
      off()
      const after = pages.get(page.id)?.at(-1)
      // An earlier registration that comes back into effect is a change too.
      if (before !== after) emit({ type: after ? "page.registered" : "page.unregistered", pageId: page.id })
    }
  }
  function registerAction<P, R>(action: ActionRegistration<P, R>) {
    const off = register(actions, "action", action as ActionRegistration)
    emit({ type: "action.registered", actionId: action.id })
    let done = false
    return () => {
      if (done) return
      done = true
      const before = actions.get(action.id)?.at(-1)
      off()
      const after = actions.get(action.id)?.at(-1)
      // An earlier registration that comes back into effect is a change too.
      if (before !== after)
        emit({ type: after ? "action.registered" : "action.unregistered", actionId: action.id })
    }
  }
  /** Marks a page as mounted and current. Nested pages stack; the innermost is the active one. */
  function activatePage(pageId: string) {
    activePages.push(pageId)
    emit({ type: "page.activated", pageId })
    let done = false
    return () => {
      if (done) return
      done = true
      activePages.splice(activePages.lastIndexOf(pageId), 1)
      emit({ type: "page.deactivated", pageId })
    }
  }

  const getPageRegistration = (id: string) => pages.get(id)?.at(-1)
  const permitted = (list?: string[]) =>
    !list?.length || (!!options.hasPermission && list.every((p) => options.hasPermission!(p)))
  const isPageAvailable = (p: PageRegistration) => permitted(p.permissions) && (p.available?.() ?? true)
  const pageData = ({ available: _a, navigate: _n, ...data }: PageRegistration): PageDefinition => data

  let appTree: { revision: number; tree: ApplicationTreeNode[] } | null = null
  /** Logical structure. Availability is evaluated when the tree is built, i.e. after the last registry change. */
  function getApplicationTree(): ApplicationTreeNode[] {
    if (appTree?.revision === revision) return appTree.tree
    const all = [...pages.keys()].map((id) => {
      const p = getPageRegistration(id)!
      return {
        ...pageData(p),
        available: isPageAvailable(p),
        navigable: !!p.navigate,
        active: activePages.includes(id),
        children: [] as ApplicationTreeNode[],
      }
    })
    const byId = new Map(all.map((p) => [p.id, p]))
    const tree: ApplicationTreeNode[] = []
    for (const p of all) {
      let parent = p.parentId ? byId.get(p.parentId) : undefined
      // A cycle would make the page unreachable; show it at the root instead.
      const seen = new Set<ApplicationTreeNode>()
      for (let a = parent; a && !seen.has(a); a = a.parentId ? byId.get(a.parentId) : undefined) {
        if (a === p) {
          parent = undefined
          break
        }
        seen.add(a)
      }
      ;(parent?.children ?? tree).push(p)
    }
    const sort = (list: ApplicationTreeNode[]) => {
      list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      list.forEach((p) => sort(p.children))
    }
    sort(tree)
    appTree = { revision, tree }
    return tree
  }
  async function navigate(pageId: string, params?: Record<string, string>): Promise<boolean> {
    const page = getPageRegistration(pageId)
    if (!page?.navigate || !isPageAvailable(page)) return false
    await page.navigate(params)
    return true
  }

  const resolveAll = (ids: Iterable<string>) => {
    const out: SemanticNode[] = []
    for (const i of ids) {
      const n = nodes.get(i)
      if (n) out.push(n)
    }
    return out
  }
  const getChildren = (instanceId: string | null) => {
    if (instanceId !== null) return resolveAll(index.parent.get(instanceId))
    // Nodes whose parent is not registered (yet) are roots too.
    return [...nodes.values()].filter((n) => !n.parentId || !nodes.has(n.parentId))
  }
  function getAncestors(instanceId: string) {
    const out: SemanticNode[] = []
    const seen = new Set([instanceId])
    for (let n = nodes.get(instanceId); n?.parentId && !seen.has(n.parentId);) {
      seen.add(n.parentId)
      n = nodes.get(n.parentId)
      if (n) out.push(n)
    }
    return out
  }
  function findNodes(q: NodeQuery): SemanticNode[] {
    const sets = [
      q.id !== undefined && index.id.get(q.id),
      q.role !== undefined && index.role.get(q.role),
      q.componentType !== undefined && index.type.get(q.componentType),
      q.capability !== undefined && index.capability.get(q.capability),
      q.pageId !== undefined && index.page.get(q.pageId),
    ].filter((s) => s !== false)
    const smallest = sets.sort((a, b) => a.size - b.size)[0]
    const pool = smallest
      ? resolveAll([...smallest].filter((i) => sets.every((s) => s.has(i))))
      : [...nodes.values()]
    return pool.filter(
      (n) =>
        (q.windowId === undefined || n.windowId === q.windowId) &&
        Object.entries(q.state ?? {}).every(([k, v]) => !!n.state?.[k as keyof SemanticState] === v),
    )
  }
  let runtimeTree: { revision: number; tree: RuntimeTreeNode[] } | null = null
  function getRuntimeTree(): RuntimeTreeNode[] {
    if (runtimeTree?.revision === revision) return runtimeTree.tree
    const seen = new Set<string>()
    const expand = (n: SemanticNode): RuntimeTreeNode => {
      seen.add(n.instanceId)
      return {
        ...n,
        children: getChildren(n.instanceId)
          .filter((c) => !seen.has(c.instanceId))
          .map(expand),
      }
    }
    runtimeTree = { revision, tree: getChildren(null).map(expand) }
    return runtimeTree.tree
  }

  const info = (a: ActionRegistration): ActionInfo => {
    const { parameters: _p, available, execute: _e, undo, ...meta } = a
    return {
      ...meta,
      available: permitted(a.permissions) && (available?.() ?? true),
      undoable: !!undo,
      running: running.get(a.id)?.size ?? 0,
    }
  }
  const getAction = (id: string): ActionInfo | undefined => {
    const a = actions.get(id)?.at(-1)
    return a && info(a)
  }
  function findActions(q: ActionQuery = {}): ActionInfo[] {
    const node = q.nodeId ? findNodes({ id: q.nodeId })[0] : undefined
    return [...actions.values()]
      .map((s) => info(s.at(-1)!))
      .filter(
        (a) =>
          (q.pageId === undefined || a.pageId === q.pageId) &&
          (q.nodeId === undefined || a.nodeId === q.nodeId || !!node?.actionIds?.includes(a.id)) &&
          (q.windowId === undefined || a.windowId === q.windowId) &&
          (q.scope === undefined || a.scope === q.scope) &&
          (q.exposed === undefined || !!a.exposed === q.exposed) &&
          (q.available === undefined || a.available === q.available),
      )
  }
  /** Global actions plus those of the active pages and the focused node, narrowest scope first. */
  function getContextActions(): ActionInfo[] {
    const focusIds = focused
      ? [nodes.get(focused), ...getAncestors(focused)].flatMap((n) => (n ? [n.id] : []))
      : []
    const own = new Set(
      focused ? [nodes.get(focused), ...getAncestors(focused)].flatMap((n) => n?.actionIds ?? []) : [],
    )
    const rank = (a: ActionInfo) =>
      own.has(a.id) || (a.nodeId && focusIds.includes(a.nodeId)) ? 0 : a.pageId ? 1 : 2
    return findActions({ available: true })
      .filter(
        (a) =>
          (!a.nodeId || rank(a) === 0 || findNodes({ id: a.nodeId }).length > 0) &&
          (!a.pageId || activePages.includes(a.pageId)),
      )
      .sort((a, b) => rank(a) - rank(b))
  }

  async function execute<R = unknown>(
    id: string,
    params?: unknown,
    { source = { type: "user" }, signal }: ExecuteOptions = {},
  ): Promise<ActionResult<R>> {
    const executionId = `x${++executions}`
    const fail = (code: ActionErrorCode, message: string, durationMs?: number): ActionResult<R> => {
      emit({ type: "action.failed", actionId: id, executionId, source: source.type, code, durationMs })
      return { status: "error", executionId, code, message }
    }
    const action = actions.get(id)?.at(-1)
    // Unexposed actions look the same as missing ones, so untrusted callers cannot probe for them.
    if (!action || (untrusted(source) && !action.exposed)) return fail("not-found", `Unknown action "${id}".`)
    if (!permitted(action.permissions)) return fail("forbidden", "Missing permission.")
    if (!info(action).available) return fail("unavailable", `"${id}" is not available right now.`)
    let input = params
    if (action.parameters) {
      const parsed = await action.parameters["~standard"].validate(params)
      if (parsed.issues) return fail("invalid-parameters", parsed.issues.map((i) => i.message).join("; "))
      input = parsed.value
    } else if (untrusted(source) && params !== undefined && params !== null) {
      return fail("invalid-parameters", "This action takes no parameters.")
    }
    try {
      if (options.authorize && !(await options.authorize(info(action), source)))
        return fail("forbidden", "Not authorized.")
      if (action.confirm ?? action.effect === "destructive") {
        if (!options.confirm) return fail("confirmation-required", "No confirmation handler is configured.")
        if (!(await options.confirm(info(action), input, source)))
          return fail("declined", "Declined by the user.")
      }
    } catch (e) {
      return fail("forbidden", e instanceof Error ? e.message : "Authorization failed.")
    }
    // The checks above may wait for the user; make sure the world has not changed underneath them.
    if (actions.get(id)?.at(-1) !== action || !info(action).available)
      return fail("unavailable", `"${id}" is no longer available.`)
    const cancelled = (durationMs?: number): ActionResult<R> => {
      emit({ type: "action.cancelled", actionId: id, executionId, source: source.type, durationMs })
      return { status: "cancelled", executionId }
    }
    if (signal?.aborted) return cancelled()

    const controller = new AbortController()
    const abort = () => controller.abort(signal?.reason)
    signal?.addEventListener("abort", abort, { once: true })
    const set = running.get(id) ?? new Set()
    running.set(id, set.add(controller))
    const started = performance.now()
    const elapsed = () => performance.now() - started
    let timedOut = false
    const timer = action.timeoutMs
      ? setTimeout(() => {
          timedOut = true
          controller.abort()
        }, action.timeoutMs)
      : undefined
    emit({ type: "action.started", actionId: id, executionId, source: source.type })
    try {
      const value = (await Promise.race([
        Promise.resolve().then(() => action.execute(input, { signal: controller.signal, source })),
        new Promise<never>((_, reject) =>
          controller.signal.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          ),
        ),
      ])) as R
      emit({
        type: "action.completed",
        actionId: id,
        executionId,
        source: source.type,
        durationMs: elapsed(),
      })
      const undo = action.undo && (async () => void (await action.undo!(input, value)))
      return { status: "success", executionId, value, ...(undo ? { undo } : {}) }
    } catch (e) {
      if (timedOut) return fail("timeout", `Timed out after ${action.timeoutMs} ms.`, elapsed())
      if (controller.signal.aborted) return cancelled(elapsed())
      return fail("failed", e instanceof Error ? e.message : String(e), elapsed())
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener("abort", abort)
      set.delete(controller)
      if (!set.size) running.delete(id)
    }
  }

  return {
    registerNode,
    unregisterNode,
    updateNode,
    reportFocus,
    registerPage,
    activatePage,
    navigate,
    registerAction,
    unregisterPage: (id: string) => {
      if (pages.delete(id)) emit({ type: "page.unregistered", pageId: id })
    },
    unregisterAction: (id: string) => {
      if (actions.delete(id)) emit({ type: "action.unregistered", actionId: id })
    },
    execute,
    cancel: (actionId: string) => running.get(actionId)?.forEach((c) => c.abort()),
    getNode: (instanceId: string) => nodes.get(instanceId),
    getChildren,
    getAncestors,
    findNodes,
    getRuntimeTree,
    getApplicationTree,
    getPage: (id: string) => {
      const p = getPageRegistration(id)
      return p && pageData(p)
    },
    getActivePage: (): PageDefinition | null => {
      const id = activePages.at(-1)
      const p = id && getPageRegistration(id)
      return p ? pageData(p) : null
    },
    getActiveWindow: () => (focused && nodes.get(focused)?.windowId) || null,
    getFocused: () => (focused ? (nodes.get(focused) ?? null) : null),
    getSelected: () => findNodes({ state: { selected: true } }),
    /** Nodes explicitly reported as visible by a platform adapter or the component itself. */
    getVisible: () => findNodes({ state: { visible: true } }),
    getAction,
    findActions,
    getContextActions,
    getHistory: () => (historyLimit > 0 ? history.slice(-historyLimit) : []),
    getRevision: () => revision,
    get size() {
      return nodes.size
    },
    subscribe(notify: (events: TimedEvent[]) => void, filter?: EventFilter) {
      const s = { notify, filter }
      subscribers.add(s)
      return () => void subscribers.delete(s)
    },
    /** Serializable, already sanitized state for export and debugging. */
    getSnapshot: () => ({
      schemaVersion: SCHEMA_VERSION,
      application: getApplicationTree(),
      runtime: getRuntimeTree(),
      actions: findActions(),
    }),
  }
}
export type SemanticStore = ReturnType<typeof createSemanticStore>
export type SemanticSnapshot = ReturnType<SemanticStore["getSnapshot"]>
