"use client"

import { useT, type ChatMessage as ChatMessageData, type RunStatus } from "@kaiwen-ui/core"
import {
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  FileIcon,
  MessageSquareIcon,
  PaperclipIcon,
  RefreshCwIcon,
  SquareIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"
import { CopyButton } from "../ui/copy-button.tsx"
import { cn } from "../lib/utils.ts"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "../ui/attachment.tsx"
import { Bubble, BubbleContent } from "../ui/bubble.tsx"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty.tsx"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../ui/hover-card.tsx"
import { IconButton } from "../ui/icon-button.tsx"
import { InputGroup, InputGroupAddon, InputGroupTextarea } from "../ui/input-group.tsx"
import { Message, MessageContent, MessageFooter } from "../ui/message.tsx"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "../ui/message-scroller.tsx"

export interface ChatMessageProps extends Omit<React.ComponentProps<typeof Message>, "content" | "role"> {
  message: Pick<ChatMessageData, "role" | "content" | "status">
  /** Custom body, e.g. <Response> for Markdown. Defaults to plain text. */
  children?: React.ReactNode
  actions?: React.ReactNode
}
/** Transcript row: user text in a quiet bubble, assistant text flush with the content column. */
export function ChatMessage({ message, children, actions, className, ...props }: ChatMessageProps) {
  const user = message.role === "user"
  const body = children ?? <span className="whitespace-pre-wrap">{message.content}</span>
  return (
    <Message align={user ? "end" : "start"} data-role={message.role} className={className} {...props}>
      <MessageContent>
        {user ? (
          <Bubble variant="secondary" align="end">
            <BubbleContent className="text-md">{body}</BubbleContent>
          </Bubble>
        ) : (
          <div
            className={cn(
              "text-md leading-(--k-leading-content)",
              message.status === "error" && "text-destructive",
            )}
          >
            {body}
            {message.status === "running" && <StreamingCursor />}
          </div>
        )}
        {actions && <MessageFooter>{actions}</MessageFooter>}
      </MessageContent>
    </Message>
  )
}
function StreamingCursor() {
  return (
    <span
      aria-hidden
      className="bg-foreground ms-0.5 inline-block h-[1em] w-0.5 animate-pulse align-text-bottom motion-reduce:animate-none"
    />
  )
}

/** Assistant message fed by an async iterable. Text is flushed once per frame, not once per token. */
export function StreamingMessage({
  stream,
  onDone,
  ...props
}: { stream: AsyncIterable<string>; onDone?: (text: string) => void } & Omit<ChatMessageProps, "message">) {
  const [message, setMessage] = React.useState<{ role: "assistant"; content: string; status: RunStatus }>({
    role: "assistant",
    content: "",
    status: "running",
  })
  const done = React.useRef(onDone)
  React.useEffect(() => {
    done.current = onDone
  })
  React.useEffect(() => {
    let cancelled = false
    let frame = 0
    let text = ""
    const flush = () => {
      frame = 0
      setMessage((m) => ({ ...m, content: text }))
    }
    void (async () => {
      let status: RunStatus = "success"
      try {
        for await (const chunk of stream) {
          if (cancelled) return
          text += chunk
          frame ||= requestAnimationFrame(flush)
        }
      } catch {
        status = "error"
      }
      if (cancelled) return
      cancelAnimationFrame(frame)
      setMessage({ role: "assistant", content: text, status })
      if (status === "success") done.current?.(text)
    })()
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [stream])
  return <ChatMessage message={message} aria-busy={message.status === "running"} {...props} />
}

/** Scrolling transcript that follows new messages until the reader scrolls away. */
export function Conversation({
  messages,
  renderMessage,
  empty,
  className,
}: {
  messages: ChatMessageData[]
  renderMessage?: (message: ChatMessageData) => React.ReactNode
  empty?: React.ReactNode
  className?: string
}) {
  const t = useT()
  if (!messages.length)
    return (
      <div className={cn("grid min-h-0 flex-1 place-items-center", className)}>
        {empty ?? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquareIcon />
              </EmptyMedia>
              <EmptyTitle>{t("chat.start")}</EmptyTitle>
              <EmptyDescription>{t("chat.startHint")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    )
  return (
    <MessageScrollerProvider>
      <MessageScroller className={cn("min-h-0 flex-1", className)}>
        <MessageScrollerViewport>
          <MessageScrollerContent className="mx-auto w-full max-w-3xl px-4 py-6">
            {messages.map((m) => (
              <MessageScrollerItem key={m.id} messageId={m.id} scrollAnchor={m.role === "user"}>
                {renderMessage?.(m) ?? <ChatMessage message={m} />}
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

export interface PromptComposerProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit: (value: string) => void
  onStop?: () => void
  /** While running, the send button becomes a stop button. */
  running?: boolean
  onAttach?: (files: File[]) => void
  accept?: string
  attachments?: React.ReactNode
  /** Controls beside the attach button, e.g. a ModelSelector. */
  tools?: React.ReactNode
  placeholder?: string
  disabled?: boolean
}
export function PromptComposer({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  running,
  onAttach,
  accept,
  attachments,
  tools,
  placeholder,
  disabled,
  className,
  ...props
}: PromptComposerProps) {
  const t = useT()
  const [own, setOwn] = React.useState(defaultValue)
  const text = value ?? own
  const files = React.useRef<HTMLInputElement>(null)
  const set = (v: string) => {
    if (value === undefined) setOwn(v)
    onValueChange?.(v)
  }
  const submit = () => {
    const trimmed = text.trim()
    if (!trimmed || disabled || running) return
    onSubmit(trimmed)
    set("")
  }
  return (
    <form
      data-slot="prompt-composer"
      className={cn("w-full", className)}
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      {...props}
    >
      <InputGroup className="bg-surface-elevated h-auto rounded-lg">
        {attachments && (
          <InputGroupAddon align="block-start" className="flex-wrap gap-2">
            {attachments}
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          aria-label={t("chat.message")}
          rows={2}
          value={text}
          disabled={disabled}
          placeholder={placeholder ?? t("chat.placeholder")}
          className="field-sizing-content max-h-60 min-h-14 text-md"
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            // isComposing: Enter confirms an IME candidate and must not send.
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              submit()
            }
          }}
        />
        <InputGroupAddon align="block-end">
          {onAttach && (
            <>
              <input
                ref={files}
                type="file"
                multiple
                hidden
                accept={accept}
                onChange={(e) => {
                  onAttach([...(e.target.files ?? [])])
                  e.target.value = ""
                }}
              />
              <IconButton label={t("chat.attach")} disabled={disabled} onClick={() => files.current?.click()}>
                <PaperclipIcon />
              </IconButton>
            </>
          )}
          {tools}
          {running && onStop ? (
            <IconButton className="ms-auto" variant="secondary" label={t("chat.stop")} onClick={onStop}>
              <SquareIcon />
            </IconButton>
          ) : (
            <IconButton
              className="ms-auto"
              variant="default"
              type="submit"
              label={t("chat.send")}
              disabled={disabled || running || !text.trim()}
            >
              <ArrowUpIcon />
            </IconButton>
          )}
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

export function FileAttachment({
  name,
  detail,
  state,
  onRemove,
}: {
  name: string
  detail?: string
  state?: React.ComponentProps<typeof Attachment>["state"]
  onRemove?: () => void
}) {
  const t = useT()
  return (
    <Attachment size="sm" state={state}>
      <AttachmentMedia>
        <FileIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name}</AttachmentTitle>
        {detail && <AttachmentDescription>{detail}</AttachmentDescription>}
      </AttachmentContent>
      {onRemove && (
        <AttachmentActions>
          <AttachmentAction aria-label={`${t("common.remove")}: ${name}`} onClick={onRemove}>
            <XIcon />
          </AttachmentAction>
        </AttachmentActions>
      )}
    </Attachment>
  )
}

/** Moves between alternative versions of a reply. `current` is 1-based. */
export function ConversationBranch({
  current,
  total,
  onChange,
  className,
}: {
  current: number
  total: number
  onChange: (n: number) => void
  className?: string
}) {
  const t = useT()
  if (total < 2) return null
  return (
    <div
      data-slot="conversation-branch"
      role="group"
      aria-label={t("chat.branch", { current, total })}
      className={cn("text-muted-foreground flex items-center text-xs tabular-nums", className)}
    >
      <IconButton
        size="xs"
        label={t("common.previous")}
        disabled={current <= 1}
        onClick={() => onChange(current - 1)}
      >
        <ChevronLeftIcon className="rtl:-scale-x-100" />
      </IconButton>
      <span aria-live="polite">
        {current} / {total}
      </span>
      <IconButton
        size="xs"
        label={t("common.next")}
        disabled={current >= total}
        onClick={() => onChange(current + 1)}
      >
        <ChevronRightIcon className="rtl:-scale-x-100" />
      </IconButton>
    </div>
  )
}

export function ConversationControls({
  text,
  onRegenerate,
  branch,
  children,
  className,
}: {
  text: string
  onRegenerate?: () => void
  branch?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const t = useT()
  return (
    <div data-slot="conversation-controls" className={cn("-ms-1.5 flex items-center gap-0.5", className)}>
      <CopyButton value={text} />
      {onRegenerate && (
        <IconButton label={t("chat.regenerate")} onClick={onRegenerate}>
          <RefreshCwIcon />
        </IconButton>
      )}
      {children}
      {branch}
    </div>
  )
}

export interface CitationSource {
  title: string
  url?: string
  excerpt?: string
}
const safeUrl = (url?: string) => (url && /^https?:\/\//i.test(url) ? url : undefined)

/** Inline reference marker with a preview. Links are limited to http(s) because model output is untrusted. */
export function Citation({
  index,
  source,
  className,
}: {
  index: number
  source: CitationSource
  className?: string
}) {
  const href = safeUrl(source.url)
  const Tag = href ? "a" : "button"
  return (
    <HoverCard openDelay={150}>
      <HoverCardTrigger asChild>
        <Tag
          {...(href ? { href, target: "_blank", rel: "noreferrer noopener" } : { type: "button" as const })}
          aria-label={`${index}: ${source.title}`}
          className={cn(
            "bg-secondary text-muted-foreground hover:text-foreground focus-visible:ring-ring mx-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-sm px-1 align-text-top text-2xs font-medium tabular-nums outline-none focus-visible:ring-2",
            className,
          )}
        >
          {index}
        </Tag>
      </HoverCardTrigger>
      <HoverCardContent className="flex flex-col gap-1 text-sm">
        <span className="font-medium">{source.title}</span>
        {source.excerpt && <span className="text-muted-foreground">{source.excerpt}</span>}
        {href && <span className="text-subtle-foreground truncate text-xs">{new URL(href).hostname}</span>}
      </HoverCardContent>
    </HoverCard>
  )
}
export function SourceList({ sources, className }: { sources: CitationSource[]; className?: string }) {
  const t = useT()
  return (
    <section data-slot="source-list" className={cn("flex flex-col gap-1 text-sm", className)}>
      <h3 className="text-muted-foreground text-xs">{t("ai.sources")}</h3>
      <ol className="flex flex-col gap-1">
        {sources.map((s, i) => {
          const href = safeUrl(s.url)
          return (
            <li key={i} className="flex gap-2">
              <span className="text-subtle-foreground tabular-nums">{i + 1}</span>
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-w-0 items-center gap-1 underline-offset-4 hover:underline"
                >
                  <span className="truncate">{s.title}</span>
                  <ExternalLinkIcon className="size-3 shrink-0" />
                </a>
              ) : (
                s.title
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function ArtifactPreview({
  title,
  kind,
  actions,
  children,
  className,
  ...props
}: { title: string; kind?: string; actions?: React.ReactNode } & React.ComponentProps<"section">) {
  const t = useT()
  return (
    <section
      data-slot="artifact-preview"
      aria-label={`${t("ai.artifact")}: ${title}`}
      className={cn("bg-card flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border", className)}
      {...props}
    >
      <header className="bg-toolbar flex h-(--k-toolbar) shrink-0 items-center gap-2 border-b px-3">
        <FileIcon className="text-muted-foreground size-3.5" />
        <h3 className="truncate text-sm font-medium">{title}</h3>
        {kind && <span className="text-subtle-foreground text-xs">{kind}</span>}
        {actions && <div className="ms-auto flex items-center gap-1">{actions}</div>}
      </header>
      <div className="min-h-0 flex-1 overflow-auto p-4">{children}</div>
    </section>
  )
}
