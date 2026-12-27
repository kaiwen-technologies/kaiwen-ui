import type { ActionInfo, ActionResult, ApplicationTreeNode, RuntimeTreeNode } from "./types.ts"
import type { SemanticStore } from "./store.ts"

export type BridgeCapability = "application-tree" | "runtime-tree" | "context" | "actions" | "execute"
export interface BridgeRequest {
  id: string | number
  method: "hello" | "getApplicationTree" | "getRuntimeTree" | "getContext" | "listActions" | "executeAction"
  params?: { actionId?: string; input?: unknown }
}
export type BridgeResponse =
  | { id: string | number | null; result: unknown }
  | {
      id: string | number | null
      error: {
        code: "invalid-request" | "unauthorized" | "forbidden" | "rate-limited" | "closed"
        message: string
      }
    }

export interface RuntimeBridgeOptions {
  /** Nothing is granted unless listed. */
  capabilities: readonly BridgeCapability[]
  /** Checked for every request, e.g. by comparing a token your transport received. */
  authorize: (credentials: unknown, request: BridgeRequest) => boolean | Promise<boolean>
  /** Restrict to these pages (and their nodes) and actions. */
  scope?: { pageIds?: readonly string[]; actionIds?: readonly string[] }
  /** Requests per minute. */
  rateLimit?: number
  onAudit?: (entry: {
    at: number
    clientId: string
    method: string
    actionId?: string
    outcome: string
  }) => void
  clientId?: string
}
const needs: Record<Exclude<BridgeRequest["method"], "hello">, BridgeCapability> = {
  getApplicationTree: "application-tree",
  getRuntimeTree: "runtime-tree",
  getContext: "context",
  listActions: "actions",
  executeAction: "execute",
}

/**
 * Opt-in access to a running app for one client. Transport-agnostic: pass parsed messages to `handle`.
 * Actions still go through the store's own exposure, permission, authorization and confirmation checks.
 */
export function createRuntimeBridge(store: SemanticStore, options: RuntimeBridgeOptions) {
  const { capabilities, scope, rateLimit = 60, clientId = "external" } = options
  const recent: number[] = []
  const abort = new AbortController()
  const pageAllowed = (id?: string) => !scope?.pageIds || (id !== undefined && scope.pageIds.includes(id))
  const actionAllowed = (a: ActionInfo) =>
    !!a.exposed && (!scope?.actionIds || scope.actionIds.includes(a.id))
  const prunePages = (list: ApplicationTreeNode[]): ApplicationTreeNode[] =>
    list.flatMap((p) => {
      const children = prunePages(p.children)
      return pageAllowed(p.id) ? [{ ...p, children }] : children
    })
  const pruneNodes = (list: RuntimeTreeNode[]): RuntimeTreeNode[] =>
    list.flatMap((n) => {
      const children = pruneNodes(n.children)
      return pageAllowed(n.pageId) ? [{ ...n, children }] : children
    })

  async function run(r: BridgeRequest): Promise<unknown> {
    switch (r.method) {
      case "hello":
        return { protocol: 1, capabilities }
      case "getApplicationTree":
        return prunePages(store.getApplicationTree())
      case "getRuntimeTree":
        return pruneNodes(store.getRuntimeTree())
      case "getContext": {
        const page = store.getActivePage()
        const focused = store.getFocused()
        return {
          activePage: page && pageAllowed(page.id) ? page : null,
          focused: focused && pageAllowed(focused.pageId) ? focused : null,
        }
      }
      case "listActions":
        return store.findActions({ exposed: true, available: true }).filter(actionAllowed)
      case "executeAction": {
        const actionId = r.params?.actionId ?? ""
        const action = store.getAction(actionId)
        if (!action || !actionAllowed(action))
          return { status: "error", code: "not-found", message: `Unknown action "${actionId}".` }
        const result: ActionResult = await store.execute(actionId, r.params?.input, {
          source: { type: "external", id: clientId },
          signal: abort.signal,
        })
        const { undo: _undo, ...data } = result as ActionResult & { undo?: unknown }
        return data
      }
    }
  }
  return {
    async handle(message: unknown, credentials?: unknown): Promise<BridgeResponse> {
      const m = message as Partial<BridgeRequest> | null
      const id = typeof m?.id === "string" || typeof m?.id === "number" ? m.id : null
      const fail = (
        code: "invalid-request" | "unauthorized" | "forbidden" | "rate-limited" | "closed",
        text: string,
      ): BridgeResponse => {
        options.onAudit?.({
          at: Date.now(),
          clientId,
          method: typeof m?.method === "string" ? m.method.slice(0, 64) : "?",
          outcome: code,
        })
        return { id, error: { code, message: text } }
      }
      if (abort.signal.aborted) return fail("closed", "The bridge is closed.")
      const now = Date.now()
      while (recent.length && recent[0]! < now - 60_000) recent.shift()
      if (recent.length >= rateLimit) return fail("rate-limited", "Too many requests.")
      recent.push(now)
      if (
        id === null ||
        typeof m?.method !== "string" ||
        !(m.method === "hello" || Object.hasOwn(needs, m.method)) ||
        (m.params !== undefined && (typeof m.params !== "object" || m.params === null))
      )
        return fail("invalid-request", "Malformed request.")
      const request = m as BridgeRequest
      try {
        if (!(await options.authorize(credentials, request))) return fail("unauthorized", "Not authorized.")
      } catch {
        return fail("unauthorized", "Not authorized.")
      }
      if (request.method !== "hello" && !capabilities.includes(needs[request.method]))
        return fail("forbidden", "Capability not granted.")
      const result = await run(request)
      options.onAudit?.({
        at: Date.now(),
        clientId,
        method: request.method,
        actionId: request.params?.actionId,
        outcome: (result as { status?: string } | null)?.status ?? "ok",
      })
      return { id: request.id, result }
    },
    close: () => abort.abort(),
  }
}
