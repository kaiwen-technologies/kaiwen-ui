"use client"

import {
  Alert,
  AlertAction,
  AlertDescription,
  Badge,
  Button,
  cn,
  Field,
  FieldGroup,
  FieldLabel,
  IconButton,
  Input,
  Slider,
  Switch,
  Text,
  Textarea,
} from "@kaiwen-ui/web"
import {
  AgentActivity,
  AgentTree,
  ApprovalRequest,
  ArtifactPreview,
  ChatMessage as MessageView,
  Conversation,
  ConversationControls,
  ExecutionPlan,
  FileAttachment,
  ModelSelector,
  PromptComposer,
  ToolCall,
  type AgentEvent,
  type PlanStep,
  type ToolCallProps,
} from "@kaiwen-ui/web/ai"
import {
  useLocale,
  useT,
  type AgentNode,
  type AgentTransport,
  type ChatMessage,
  type RunStatus,
  type SelectorOption,
} from "@kaiwen-ui/core"
import { SidebarItem, SidebarSection } from "@kaiwen-ui/desktop"
import { MessageSquareIcon, PlusIcon, Trash2Icon } from "lucide-react"
import * as React from "react"
import { useText, type L } from "../text.ts"
import { SearchForm } from "./forms.tsx"

export const ChatComposer = PromptComposer
export const ArtifactPanel = ArtifactPreview
export const AttachmentPreview = FileAttachment

/** Chat state over any AgentTransport: streaming, stopping, retrying and error recovery. */
export function useChat(transport: AgentTransport, initial: ChatMessage[] = []) {
  const [messages, setMessages] = React.useState(initial)
  const [status, setStatus] = React.useState<RunStatus>("idle")
  const [error, setError] = React.useState<string>()
  const abort = React.useRef<AbortController | null>(null)
  const seq = React.useRef(0)
  React.useEffect(() => () => abort.current?.abort(), [])
  async function run(history: ChatMessage[]) {
    abort.current?.abort()
    const controller = (abort.current = new AbortController())
    const id = `a${++seq.current}-${history.length}`
    setError(undefined)
    setStatus("running")
    setMessages([...history, { id, role: "assistant", content: "", status: "running" }])
    const patch = (f: (m: ChatMessage) => ChatMessage) =>
      abort.current === controller && setMessages((list) => list.map((m) => (m.id === id ? f(m) : m)))
    const settle = (s: RunStatus) => {
      patch((m) => ({ ...m, status: s }))
      if (abort.current === controller) setStatus(s === "running" ? "success" : s)
    }
    try {
      for await (const chunk of transport.send(history, { signal: controller.signal }))
        if (chunk.type === "text") patch((m) => ({ ...m, content: m.content + chunk.text }))
      settle("success")
    } catch (e) {
      if (controller.signal.aborted) return settle("cancelled")
      settle("error")
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  const send = (content: string) =>
    run([...messages, { id: `u${++seq.current}-${messages.length}`, role: "user", content }])
  const regenerate = () => {
    const last = messages.findLastIndex((m) => m.role === "user")
    if (last >= 0) void run(messages.slice(0, last + 1))
  }
  const reset = (next: ChatMessage[] = []) => {
    abort.current?.abort()
    abort.current = null
    setMessages(next)
    setStatus("idle")
    setError(undefined)
  }
  return {
    messages,
    status,
    error,
    running: status === "running",
    send,
    stop: () => abort.current?.abort(),
    regenerate,
    reset,
  }
}
export function ChatPanel({
  chat,
  composerTools,
  empty,
  className,
}: {
  chat: ReturnType<typeof useChat>
  composerTools?: React.ReactNode
  empty?: React.ReactNode
  className?: string
}) {
  const t = useT()
  return (
    <div className={cn("flex size-full min-h-0 flex-col", className)}>
      <div className="min-h-0 flex-1">
        <Conversation
          messages={chat.messages}
          empty={empty}
          renderMessage={(m) => (
            <DefaultMessage
              key={m.id}
              message={m}
              onRegenerate={
                m.role === "assistant" && m.id === chat.messages.at(-1)?.id && !chat.running
                  ? chat.regenerate
                  : undefined
              }
            />
          )}
        />
      </div>
      <div className="mx-auto w-full max-w-3xl px-4 pb-4">
        {chat.error && (
          <Alert variant="destructive" className="mb-2">
            <AlertDescription>{chat.error}</AlertDescription>
            <AlertAction>
              <Button size="xs" variant="outline" onClick={chat.regenerate}>
                {t("common.retry")}
              </Button>
            </AlertAction>
          </Alert>
        )}
        <PromptComposer
          onSubmit={(text) => void chat.send(text)}
          onStop={chat.stop}
          running={chat.running}
          tools={composerTools}
        />
      </div>
    </div>
  )
}
// Markdown rendering is large, so it arrives after the first paint. Until then the text is shown as it is.
const Markdown = React.lazy(() => import("@kaiwen-ui/web/response").then((m) => ({ default: m.Response })))
function DefaultMessage({ message, onRegenerate }: { message: ChatMessage; onRegenerate?: () => void }) {
  return (
    <MessageView
      message={message}
      actions={
        message.role === "assistant" && message.status !== "running" ? (
          <ConversationControls text={message.content} onRegenerate={onRegenerate} />
        ) : undefined
      }
    >
      {message.role === "assistant" ? (
        <React.Suspense fallback={<span className="whitespace-pre-wrap">{message.content}</span>}>
          <Markdown>{message.content}</Markdown>
        </React.Suspense>
      ) : undefined}
    </MessageView>
  )
}

export interface ConversationSummary {
  id: string
  title: string
  at: number
  pinned?: boolean
}
/** Grouped by day, searchable, with rename-free quick actions. */
export function ConversationList({
  items,
  value,
  onValueChange,
  onCreate,
  onDelete,
  now,
}: {
  items: ConversationSummary[]
  value?: string
  onValueChange: (id: string) => void
  onCreate?: () => void
  onDelete?: (id: string) => void
  now: number
}) {
  const x = useText()
  const { lower, relativeTime } = useLocale()
  const [query, setQuery] = React.useState("")
  const shown = items.filter((i) => lower(i.title).includes(lower(query)))
  const groups: [L, ConversationSummary[]][] = [
    [["Pinned", "Sabitlenen"], shown.filter((i) => i.pinned)],
    [["Today", "Bugün"], shown.filter((i) => !i.pinned && now - i.at < 864e5)],
    [["Earlier", "Daha önce"], shown.filter((i) => !i.pinned && now - i.at >= 864e5)],
  ]
  return (
    <div>
      <div className="flex items-center gap-1 pb-1">
        <SearchForm className="flex-1" value={query} onValueChange={setQuery} />
        {onCreate && (
          <IconButton label={x(["New chat", "Yeni sohbet"])} onClick={onCreate}>
            <PlusIcon />
          </IconButton>
        )}
      </div>
      {groups
        .filter(([, list]) => list.length)
        .map(([title, list]) => (
          <SidebarSection key={title[0]} title={x(title)}>
            {list.map((i) => (
              <div key={i.id} className="group/row relative">
                <SidebarItem
                  icon={<MessageSquareIcon />}
                  active={i.id === value}
                  trailing={onDelete ? undefined : relativeTime(i.at, now)}
                  onClick={() => onValueChange(i.id)}
                >
                  {i.title}
                </SidebarItem>
                {onDelete && (
                  <IconButton
                    size="xs"
                    label={x([`Delete ${i.title}`, `Sil: ${i.title}`])}
                    className="absolute end-1 top-1/2 -translate-y-1/2 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100"
                    onClick={() => onDelete(i.id)}
                  >
                    <Trash2Icon />
                  </IconButton>
                )}
              </div>
            ))}
          </SidebarSection>
        ))}
      {!shown.length && (
        <p className="text-muted-foreground p-2 text-xs">{x(["No conversations", "Sohbet yok"])}</p>
      )}
    </div>
  )
}
export const ChatHistory = ConversationList

export function AgentActivityPanel({
  agents,
  events,
  plan,
  selected,
  onSelect,
}: {
  agents: AgentNode[]
  events: AgentEvent[]
  plan?: PlanStep[]
  selected?: string
  onSelect?: (id: string) => void
}) {
  const x = useText()
  return (
    <div className="grid grid-cols-1 gap-4 p-3">
      <section>
        <Text variant="subheading" as="h2" className="mb-1">
          {x(["Agents", "Ajanlar"])}
        </Text>
        <AgentTree agents={agents} selected={selected} onSelect={onSelect} />
      </section>
      {plan && <ExecutionPlan steps={plan} />}
      <section>
        <Text variant="subheading" as="h2" className="mb-1">
          {x(["Activity", "Etkinlik"])}
        </Text>
        <AgentActivity events={events} />
      </section>
    </div>
  )
}
export interface PendingApproval {
  id: string
  title: L
  description?: L
  destructive?: boolean
  detail?: string
}
export function ToolExecutionPanel({
  calls,
  approvals = [],
  onDecide,
}: {
  calls: (ToolCallProps & { id: string })[]
  approvals?: PendingApproval[]
  onDecide?: (id: string, approved: boolean) => void
}) {
  const x = useText()
  return (
    <div className="grid grid-cols-1 gap-2">
      {approvals.map((a) => (
        <ApprovalRequest
          key={a.id}
          title={x(a.title)}
          description={a.description && x(a.description)}
          destructive={a.destructive}
          onApprove={() => onDecide?.(a.id, true)}
          onDeny={() => onDecide?.(a.id, false)}
        >
          {a.detail && (
            <pre className="bg-surface-recessed overflow-x-auto rounded-md p-2 font-mono text-xs">
              {a.detail}
            </pre>
          )}
        </ApprovalRequest>
      ))}
      {calls.map(({ id, ...c }) => (
        <ToolCall key={id} {...c} />
      ))}
    </div>
  )
}
export interface ModelConfig {
  model: string
  temperature: number
  maxTokens: number
  stream: boolean
}
export function ModelConfigurationPanel({
  value,
  onValueChange,
  models,
}: {
  value: ModelConfig
  onValueChange: (v: ModelConfig) => void
  models: SelectorOption[]
}) {
  const x = useText()
  const { number } = useLocale()
  const id = React.useId()
  const slider = (key: "temperature" | "maxTokens", label: L, min: number, max: number, step: number) => (
    <Field>
      <div className="flex justify-between">
        <span className="text-sm">{x(label)}</span>
        <output className="text-muted-foreground text-xs tabular-nums">{number(value[key])}</output>
      </div>
      <Slider
        aria-label={x(label)}
        value={[value[key]]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onValueChange({ ...value, [key]: v! })}
      />
    </Field>
  )
  return (
    <FieldGroup>
      <Field>
        <span className="text-sm">{x(["Model", "Model"])}</span>
        <ModelSelector
          options={models}
          value={value.model}
          onValueChange={(model) => onValueChange({ ...value, model })}
          variant="outline"
        />
      </Field>
      {slider("temperature", ["Temperature", "Sıcaklık"], 0, 2, 0.1)}
      {slider("maxTokens", ["Maximum output", "En fazla çıktı"], 256, 8192, 256)}
      <Field orientation="horizontal">
        <Switch
          id={id}
          checked={value.stream}
          onCheckedChange={(stream) => onValueChange({ ...value, stream })}
        />
        <FieldLabel htmlFor={id}>{x(["Stream responses", "Yanıtları akışla göster"])}</FieldLabel>
      </Field>
    </FieldGroup>
  )
}
export interface AgentConfig {
  name: string
  instructions: string
  tools: string[]
  approval: boolean
}
export function AgentConfigurationPanel({
  value,
  onValueChange,
  tools,
}: {
  value: AgentConfig
  onValueChange: (v: AgentConfig) => void
  tools: { id: string; label: L; description?: L }[]
}) {
  const x = useText()
  const id = React.useId()
  return (
    <FieldGroup>
      <Field data-invalid={!value.name.trim() || undefined}>
        <FieldLabel htmlFor={`${id}n`}>{x(["Name", "Ad"])}</FieldLabel>
        <Input
          id={`${id}n`}
          value={value.name}
          aria-invalid={!value.name.trim()}
          onChange={(e) => onValueChange({ ...value, name: e.target.value })}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}i`}>{x(["Instructions", "Yönergeler"])}</FieldLabel>
        <Textarea
          id={`${id}i`}
          rows={6}
          value={value.instructions}
          onChange={(e) => onValueChange({ ...value, instructions: e.target.value })}
        />
      </Field>
      <fieldset className="grid gap-1">
        <legend className="mb-1 text-sm">{x(["Tools", "Araçlar"])}</legend>
        {tools.map((tool) => (
          <div key={tool.id} className="flex items-center gap-3 py-1">
            <Switch
              id={id + tool.id}
              checked={value.tools.includes(tool.id)}
              onCheckedChange={(on) =>
                onValueChange({
                  ...value,
                  tools: on ? [...value.tools, tool.id] : value.tools.filter((i) => i !== tool.id),
                })
              }
            />
            <label htmlFor={id + tool.id} className="min-w-0">
              <span className="block text-sm">{x(tool.label)}</span>
              {tool.description && (
                <span className="text-muted-foreground text-xs">{x(tool.description)}</span>
              )}
            </label>
          </div>
        ))}
      </fieldset>
      <Field orientation="horizontal">
        <Switch
          id={`${id}a`}
          checked={value.approval}
          onCheckedChange={(approval) => onValueChange({ ...value, approval })}
        />
        <FieldLabel htmlFor={`${id}a`}>
          {x(["Ask before running tools", "Araçları çalıştırmadan önce sor"])}
        </FieldLabel>
      </Field>
    </FieldGroup>
  )
}
/** Finds {{variables}}, lets the user fill them and shows the resulting prompt. */
export function PromptEditor({
  value,
  onValueChange,
  onRun,
  running,
}: {
  value: string
  onValueChange: (v: string) => void
  onRun?: (prompt: string) => void
  running?: boolean
}) {
  const x = useText()
  const [vars, setVars] = React.useState<Record<string, string>>({})
  const names = [...new Set([...value.matchAll(/\{\{\s*([\w-]+)\s*\}\}/g)].map((m) => m[1]!))]
  const filled = value.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (all, n: string) => vars[n] || all)
  const missing = names.filter((n) => !vars[n])
  return (
    <div className="grid gap-3">
      <Textarea
        aria-label={x(["Prompt", "İstem"])}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        rows={9}
        className="font-mono text-sm"
      />
      {names.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {names.map((n) => (
            <label key={n} className="grid gap-1 text-xs">
              <span className="text-muted-foreground font-mono">{n}</span>
              <Input value={vars[n] ?? ""} onChange={(e) => setVars({ ...vars, [n]: e.target.value })} />
            </label>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        {onRun && (
          <Button disabled={running || !value.trim() || missing.length > 0} onClick={() => onRun(filled)}>
            {x(["Run", "Çalıştır"])}
          </Button>
        )}
        {missing.length > 0 && (
          <Badge variant="outline">
            {x([`${missing.length} variables to fill`, `${missing.length} değişken eksik`])}
          </Badge>
        )}
        <span className="text-muted-foreground ms-auto text-xs tabular-nums">
          {x([`${filled.length} characters`, `${filled.length} karakter`])}
        </span>
      </div>
    </div>
  )
}
