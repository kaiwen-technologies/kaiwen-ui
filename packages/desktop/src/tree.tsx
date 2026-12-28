"use client"

import { useLocale } from "@kaiwen-ui/core"
import { cn, ContextMenu, ContextMenuContent, ContextMenuTrigger, useOptionalTheme } from "@kaiwen-ui/web"
import { useVirtualizer } from "@tanstack/react-virtual"
import { ChevronRightIcon, FileTextIcon, FolderIcon, FolderOpenIcon } from "lucide-react"
import * as React from "react"

export interface TreeNode {
  id: string
  name: string
  children?: TreeNode[]
  icon?: React.ReactNode
  badge?: React.ReactNode
  disabled?: boolean
}
interface FlatNode {
  node: TreeNode
  level: number
  parent: string | null
  position: number
  size: number
}

function flatten(
  nodes: TreeNode[],
  expanded: ReadonlySet<string>,
  level = 0,
  parent: string | null = null,
  out: FlatNode[] = [],
) {
  nodes.forEach((node, i) => {
    out.push({ node, level, parent, position: i + 1, size: nodes.length })
    if (node.children && expanded.has(node.id)) flatten(node.children, expanded, level + 1, node.id, out)
  })
  return out
}

/** Highlights every occurrence of `query`, comparing with the active locale's casing. */
export function SearchHighlight({ text, query }: { text: string; query?: string }) {
  const { lower } = useLocale()
  if (!query) return <>{text}</>
  const [hay, needle] = [lower(text), lower(query)]
  // Some locales change string length when lowercased; positions would be wrong, so skip marking.
  if (hay.length !== text.length || !needle) return <>{text}</>
  const parts: React.ReactNode[] = []
  let from = 0
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, from)) {
    parts.push(
      text.slice(from, at),
      <mark key={at} className="bg-brand/25 text-foreground rounded-xs">
        {text.slice(at, at + needle.length)}
      </mark>,
    )
    from = at + needle.length
  }
  return (
    <>
      {parts}
      {text.slice(from)}
    </>
  )
}

export function TreeIndent({ level }: { level: number }) {
  return (
    <>
      {Array.from({ length: level }, (_, i) => (
        <span key={i} aria-hidden className="border-separator ms-1.5 h-full w-2 shrink-0 border-s" />
      ))}
    </>
  )
}

export function InlineRename({
  value,
  onCommit,
  onCancel,
  className,
}: {
  value: string
  onCommit: (name: string) => void
  onCancel: () => void
  className?: string
}) {
  const { t } = useLocale()
  const done = React.useRef(false)
  const finish = (name: string | null) => {
    if (done.current) return
    done.current = true
    const trimmed = name?.trim()
    if (trimmed && trimmed !== value) onCommit(trimmed)
    else onCancel()
  }
  return (
    <input
      autoFocus
      aria-label={t("tree.rename", { name: value })}
      defaultValue={value}
      onFocus={(e) =>
        e.target.setSelectionRange(0, value.lastIndexOf(".") > 0 ? value.lastIndexOf(".") : value.length)
      }
      onBlur={(e) => finish(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === "Enter" && !e.nativeEvent.isComposing) finish(e.currentTarget.value)
        if (e.key === "Escape") finish(null)
      }}
      className={cn(
        "bg-background border-ring h-5 min-w-0 flex-1 rounded-sm border px-1 text-sm outline-none",
        className,
      )}
    />
  )
}

export interface TreeViewProps extends Omit<React.ComponentProps<"div">, "onSelect" | "contextMenu"> {
  nodes: TreeNode[]
  label?: string
  selected?: string
  onSelect?: (node: TreeNode) => void
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (ids: string[]) => void
  query?: string
  onRename?: (id: string, name: string) => void
  /** Called when a node is dropped on a folder, or on the root (null). */
  onMove?: (id: string, target: string | null) => void
  /** Menu for the focused node. */
  contextMenu?: (node: TreeNode) => React.ReactNode
  /** Mount only visible rows. The tree needs a bounded height. */
  virtual?: boolean
  renderIcon?: (node: TreeNode, open: boolean) => React.ReactNode
}
const contains = (node: TreeNode, id: string): boolean =>
  node.id === id || !!node.children?.some((c) => contains(c, id))
const find = (nodes: TreeNode[], id: string): TreeNode | undefined => {
  for (const n of nodes) {
    const hit = n.id === id ? n : n.children && find(n.children, id)
    if (hit) return hit
  }
}

/** ARIA tree with roving focus, type-ahead, rename (F2), drag and drop, and optional virtualization. */
export function TreeView({
  nodes,
  label,
  selected,
  onSelect,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  query,
  onRename,
  onMove,
  contextMenu,
  virtual = false,
  renderIcon,
  className,
  ...props
}: TreeViewProps) {
  const { t, lower } = useLocale()
  const [own, setOwn] = React.useState(defaultExpanded)
  const open = React.useMemo(() => new Set(expanded ?? own), [expanded, own])
  const flat = React.useMemo(() => flatten(nodes, open), [nodes, open])
  const [focused, setFocused] = React.useState<string | null>(null)
  const [renaming, setRenaming] = React.useState<string | null>(null)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const [dropTarget, setDropTarget] = React.useState<string | null>(null)
  const [menuNode, setMenuNode] = React.useState<TreeNode | null>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const typed = React.useRef({ text: "", at: 0 })
  const rowHeight = useOptionalTheme()?.resolved.sizes["sidebar-row"] ?? 28
  const virtualizer = useVirtualizer({
    count: flat.length,
    enabled: virtual,
    getScrollElement: () => root.current,
    estimateSize: () => rowHeight,
    overscan: 10,
    getItemKey: (i) => flat[i]!.node.id,
  })
  React.useEffect(() => {
    if (virtual) virtualizer.measure()
  }, [virtual, virtualizer, rowHeight])
  const items = virtual ? virtualizer.getVirtualItems() : null
  const current = flat.some((f) => f.node.id === focused)
    ? focused
    : flat.some((f) => f.node.id === selected)
      ? selected
      : flat[0]?.node.id

  const setExpanded = (id: string, value: boolean) => {
    const next = value ? [...open, id] : [...open].filter((x) => x !== id)
    setOwn(next)
    onExpandedChange?.(next)
  }
  const focusRow = (id: string) => {
    setFocused(id)
    const index = flat.findIndex((f) => f.node.id === id)
    if (virtual) virtualizer.scrollToIndex(index)
    requestAnimationFrame(() =>
      root.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(id)}"]`)?.focus(),
    )
  }
  const activate = (node: TreeNode) => {
    if (node.disabled) return
    if (node.children) setExpanded(node.id, !open.has(node.id))
    onSelect?.(node)
  }
  const onKeyDown = (e: React.KeyboardEvent, f: FlatNode) => {
    const i = flat.indexOf(f)
    const { node } = f
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl"
    const key =
      rtl && e.key === "ArrowLeft" ? "ArrowRight" : rtl && e.key === "ArrowRight" ? "ArrowLeft" : e.key
    const go = (n?: FlatNode) => n && focusRow(n.node.id)
    if (key === "ArrowDown") go(flat[i + 1])
    else if (key === "ArrowUp") go(flat[i - 1])
    else if (key === "Home") go(flat[0])
    else if (key === "End") go(flat.at(-1))
    else if (key === "ArrowRight" && node.children) {
      if (open.has(node.id)) go(flat[i + 1]?.parent === node.id ? flat[i + 1] : undefined)
      else setExpanded(node.id, true)
    } else if (key === "ArrowLeft") {
      if (node.children && open.has(node.id)) setExpanded(node.id, false)
      else if (f.parent) focusRow(f.parent)
    } else if (key === "Enter" || key === " ") activate(node)
    else if (key === "F2" && onRename) setRenaming(node.id)
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = performance.now()
      typed.current = {
        text: (now - typed.current.at < 600 ? typed.current.text : "") + lower(e.key),
        at: now,
      }
      const from = typed.current.text.length > 1 ? i : i + 1
      go(
        [...flat.slice(from), ...flat.slice(0, from)].find((x) =>
          lower(x.node.name).startsWith(typed.current.text),
        ),
      )
    } else return
    e.preventDefault()
    e.stopPropagation()
  }
  const drop = (target: string | null) => {
    const source = dragging && find(nodes, dragging)
    setDragging(null)
    setDropTarget(null)
    // A folder cannot be moved into itself or its descendants.
    if (source && target !== source.id && !(target && contains(source, target))) onMove?.(source.id, target)
  }

  const row = (f: FlatNode, style?: React.CSSProperties) => {
    const { node, level } = f
    const isOpen = open.has(node.id)
    return (
      <div
        key={node.id}
        role="treeitem"
        data-node={node.id}
        data-slot={node.children ? "folder-item" : "file-item"}
        aria-level={level + 1}
        aria-posinset={f.position}
        aria-setsize={f.size}
        aria-expanded={node.children ? isOpen : undefined}
        aria-selected={selected === node.id}
        aria-disabled={node.disabled}
        aria-label={node.name}
        tabIndex={current === node.id ? 0 : -1}
        style={style}
        draggable={!!onMove && renaming !== node.id}
        onDragStart={(e) => {
          e.stopPropagation()
          e.dataTransfer.effectAllowed = "move"
          e.dataTransfer.setData("text/plain", node.id)
          setDragging(node.id)
        }}
        onDragEnd={() => {
          setDragging(null)
          setDropTarget(null)
        }}
        onDragOver={(e) => {
          if (dragging && node.children) {
            e.preventDefault()
            e.stopPropagation()
            setDropTarget(node.id)
          }
        }}
        onDrop={(e) => {
          if (node.children) {
            e.preventDefault()
            e.stopPropagation()
            drop(node.id)
          }
        }}
        onFocus={() => setFocused(node.id)}
        onContextMenu={() => {
          setFocused(node.id)
          setMenuNode(node)
        }}
        onClick={() => activate(node)}
        onKeyDown={(e) => onKeyDown(e, f)}
        className={cn(
          "text-sidebar-foreground hover:bg-sidebar-accent aria-selected:bg-surface-selected aria-selected:text-foreground focus-visible:ring-ring flex h-(--k-sidebar-row) w-full min-w-0 items-center rounded-md pe-2 text-sm outline-none select-none focus-visible:ring-2 focus-visible:ring-inset aria-disabled:opacity-50",
          dragging === node.id && "opacity-60",
          dropTarget === node.id && dragging !== node.id && "bg-surface-hover ring-ring ring-1 ring-inset",
        )}
      >
        <TreeIndent level={level} />
        <span className="text-subtle-foreground grid w-4 shrink-0 place-items-center">
          {node.children && (
            <ChevronRightIcon
              className={cn(
                "size-3 transition-transform rtl:-scale-x-100",
                isOpen && "rotate-90 rtl:rotate-90",
              )}
            />
          )}
        </span>
        <span className="text-muted-foreground me-1.5 grid shrink-0 place-items-center [&>svg]:size-3.5">
          {node.icon ??
            (renderIcon ? (
              renderIcon(node, isOpen)
            ) : node.children ? (
              isOpen ? (
                <FolderOpenIcon />
              ) : (
                <FolderIcon />
              )
            ) : (
              <FileTextIcon />
            ))}
        </span>
        {renaming === node.id ? (
          <InlineRename
            value={node.name}
            onCancel={() => {
              setRenaming(null)
              focusRow(node.id)
            }}
            onCommit={(name) => {
              setRenaming(null)
              onRename?.(node.id, name)
              focusRow(node.id)
            }}
          />
        ) : (
          <span className="truncate">
            <SearchHighlight text={node.name} query={query} />
          </span>
        )}
        {node.badge && (
          <span className="text-subtle-foreground ms-auto ps-2 text-xs tabular-nums">{node.badge}</span>
        )}
      </div>
    )
  }
  const tree = (
    <div
      ref={root}
      role="tree"
      data-slot="tree-view"
      aria-label={label ?? t("tree.label")}
      className={cn("min-w-0", virtual && "h-full overflow-y-auto", className)}
      onDragOver={(e) => {
        if (dragging) {
          e.preventDefault()
          setDropTarget(null)
        }
      }}
      onDrop={(e) => {
        e.preventDefault()
        drop(null)
      }}
      {...props}
    >
      {items ? (
        <div role="presentation" className="relative" style={{ height: virtualizer.getTotalSize() }}>
          {items.map((v) =>
            row(flat[v.index]!, {
              position: "absolute",
              insetInline: 0,
              top: 0,
              height: v.size,
              transform: `translateY(${v.start}px)`,
            }),
          )}
        </div>
      ) : (
        flat.map((f) => row(f))
      )}
    </div>
  )
  if (!contextMenu) return tree
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{tree}</ContextMenuTrigger>
      <TreeContextMenu>{menuNode && contextMenu(menuNode)}</TreeContextMenu>
    </ContextMenu>
  )
}
export function TreeContextMenu(props: React.ComponentProps<typeof ContextMenuContent>) {
  return <ContextMenuContent className="min-w-44" {...props} />
}
export const FileTree = TreeView
export const VirtualTree = (props: Omit<TreeViewProps, "virtual">) => <TreeView virtual {...props} />

export interface OutlineHeading {
  id: string
  text: string
  level: number
}
/** Nests a flat list of document headings. */
export function headingsToTree(headings: OutlineHeading[]): TreeNode[] {
  const root: TreeNode[] = []
  const stack: { level: number; children: TreeNode[]; node?: TreeNode }[] = [{ level: 0, children: root }]
  for (const h of headings) {
    while (stack.length > 1 && stack.at(-1)!.level >= h.level) stack.pop()
    const parent = stack.at(-1)!
    if (parent.node) parent.node.children = parent.children
    const node: TreeNode = { id: h.id, name: h.text }
    parent.children.push(node)
    stack.push({ level: h.level, children: [], node })
  }
  return root
}
export function OutlineTree({
  headings,
  ...props
}: { headings: OutlineHeading[] } & Omit<TreeViewProps, "nodes" | "renderIcon">) {
  const { t } = useLocale()
  const nodes = React.useMemo(() => headingsToTree(headings), [headings])
  return (
    <TreeView
      nodes={nodes}
      label={t("tree.outline")}
      defaultExpanded={headings.map((h) => h.id)}
      renderIcon={() => null}
      {...props}
    />
  )
}
