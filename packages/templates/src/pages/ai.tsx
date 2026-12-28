"use client"

import { Button, IconButton, Tabs, TabsContent, TabsList, TabsTrigger, Text, Textarea } from "@kaiwen-ui/web"
import {
  AgentTimeline,
  ContextUsage,
  MultiAgentStatus,
  ModelSelector,
  SourceList,
  TaskProgress,
  TokenUsage,
  type AgentEvent,
  type PlanStep,
} from "@kaiwen-ui/web/ai"
import { SpeechStatus } from "@kaiwen-ui/web/audio"
import {
  useLocale,
  type AgentNode,
  type ChatMessage,
  type RunStatus,
  type SpeechState,
} from "@kaiwen-ui/core"
import { InspectorPanel, PanelHeader, PropertyGrid, SidebarItem, SidebarSection } from "@kaiwen-ui/desktop"
import { FileCodeIcon, FileTextIcon, MicIcon, PhoneOffIcon, SaveIcon, Trash2Icon } from "lucide-react"
import * as React from "react"
import { CodeSnippet } from "../blocks/code.tsx"
import { createDemoSpeechToText, createDemoTransport, demoTextToSpeech } from "../adapters.ts"
import {
  AgentActivityPanel,
  AgentConfigurationPanel,
  ArtifactPanel,
  ChatPanel,
  ConversationList,
  ModelConfigurationPanel,
  PromptEditor,
  ToolExecutionPanel,
  useChat,
  type AgentConfig,
  type ConversationSummary,
  type ModelConfig,
  type PendingApproval,
} from "../blocks/ai.tsx"
import { ChartPanel, EmptyStatePanel, StatisticsRow } from "../blocks/data.tsx"
import {
  DashboardLayout,
  DualSidebarLayout,
  InspectorWorkspace,
  MultiPanelWorkspace,
  SingleSidebarLayout,
} from "../layouts.tsx"
import { agents, minutesAgo, models, NOW, series } from "../data.ts"
import { useText, type L, type TextFn } from "../text.ts"

const reply = (x: TextFn) => (prompt: string) =>
  x([
    `You asked: “${prompt.slice(0, 80)}”. This is a demo transport, so the answer is fixed. Connect your own **AgentTransport** to talk to a real model:\n\n1. Return text chunks as they arrive.\n2. Stop when the abort signal fires.\n3. Throw to show the error state.`,
    `Sorunuz: “${prompt.slice(0, 80)}”. Bu bir demo aktarıcısı, bu yüzden yanıt sabit. Gerçek bir modelle konuşmak için kendi **AgentTransport** bağlantınızı ekleyin:\n\n1. Metin parçalarını geldikçe döndürün.\n2. İptal sinyali gelince durun.\n3. Hata durumunu göstermek için hata fırlatın.`,
  ])
const history = (x: TextFn): ChatMessage[] => [
  {
    id: "m1",
    role: "user",
    content: x(["What should I test before the release?", "Sürümden önce neyi test etmeliyim?"]),
  },
  {
    id: "m2",
    role: "assistant",
    status: "success",
    content: x([
      "Start with what users cannot undo:\n\n- **Updates** from the previous version\n- **Backups** and restoring them\n- **Recording** with a second microphone",
      "Kullanıcıların geri alamayacağı şeylerle başlayın:\n\n- Önceki sürümden **güncelleme**\n- **Yedekler** ve geri yükleme\n- İkinci mikrofonla **kayıt**",
    ]),
  },
]
const useDemoChat = (initial?: ChatMessage[]) => {
  const x = useText()
  const transport = React.useMemo(() => createDemoTransport(reply(x)), [x])
  return useChat(transport, initial)
}
const chatEmpty = (
  <EmptyStatePanel
    title={["Start a conversation", "Bir sohbet başlatın"]}
    description={[
      "Ask about your notes, code or recordings.",
      "Notlarınız, kodunuz ya da kayıtlarınız hakkında sorun.",
    ]}
  />
)

export function AiChatPage() {
  const x = useText()
  const [items, setItems] = React.useState<ConversationSummary[]>(() => [
    { id: "c1", title: x(["Before the release", "Sürümden önce"]), at: minutesAgo(8), pinned: true },
    { id: "c2", title: x(["Turkish date formats", "Türkçe tarih biçimleri"]), at: minutesAgo(180) },
    { id: "c3", title: x(["Naming the inspector", "Denetleyiciye ad bulma"]), at: minutesAgo(8600) },
  ])
  const [id, setId] = React.useState("c1")
  const [model, setModel] = React.useState("local-large")
  const chat = useDemoChat(React.useMemo(() => history(x), [x]))
  const open = (next: string) => {
    setId(next)
    chat.reset(next === "c1" ? history(x) : [])
  }
  const create = () => {
    const next = `n${items.length}`
    setItems([{ id: next, title: x(["New chat", "Yeni sohbet"]), at: NOW }, ...items])
    open(next)
  }
  return (
    <SingleSidebarLayout
      title={items.find((i) => i.id === id)?.title ?? x(["Chat", "Sohbet"])}
      primary={
        <div className="p-2">
          <ConversationList
            items={items}
            value={id}
            now={NOW}
            onValueChange={open}
            onCreate={create}
            onDelete={(d) => {
              const rest = items.filter((i) => i.id !== d)
              setItems(rest)
              if (d === id) {
                if (rest[0]) open(rest[0].id)
                else {
                  setId("")
                  chat.reset()
                }
              }
            }}
          />
        </div>
      }
    >
      <ChatPanel
        chat={chat}
        empty={chatEmpty}
        composerTools={<ModelSelector options={models} value={model} onValueChange={setModel} />}
      />
    </SingleSidebarLayout>
  )
}
/** Turn-based voice conversation. Speech engines come in through adapters. */
export function VoiceChatPage() {
  const x = useText()
  const [state, setState] = React.useState<SpeechState>("idle")
  const [lines, setLines] = React.useState<{ who: "you" | "agent"; text: string }[]>([])
  const [partial, setPartial] = React.useState("")
  const run = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => run.current?.abort(), [])
  async function talk() {
    const c = (run.current = new AbortController())
    const stt = createDemoSpeechToText([x(["What is left for today?", "Bugün için ne kaldı?"])])
    setState("connecting")
    const heard = await new Promise<string>((resolve) => {
      let session: { cancel: () => void } | undefined
      c.signal.addEventListener("abort", () => {
        session?.cancel()
        resolve("")
      })
      void stt
        .start({
          onPartial: setPartial,
          onFinal: (t) => {
            setPartial("")
            resolve(t)
          },
          onStateChange: setState,
          onError: () => {
            setState("error")
            resolve("")
          },
        })
        .then((s) => {
          session = s
          if (c.signal.aborted) s.cancel()
        })
    })
    if (c.signal.aborted || !heard) return
    const answer = x([
      "Two tasks: release notes and the Turkish strings.",
      "İki görev: sürüm notları ve Türkçe metinler.",
    ])
    setLines((l) => [...l, { who: "you", text: heard }, { who: "agent", text: answer }])
    await demoTextToSpeech
      .speak(answer, { signal: c.signal, onStateChange: (s) => !c.signal.aborted && setState(s) })
      .catch(() => {})
  }
  const stop = () => {
    run.current?.abort()
    setPartial("")
    setState("idle")
  }
  const active = state !== "idle" && state !== "error"
  return (
    <div className="mx-auto flex size-full max-w-lg flex-col items-center gap-6 p-6">
      <Text variant="heading" as="h1">
        {x(["Voice chat", "Sesli sohbet"])}
      </Text>
      <div
        aria-hidden
        className="bg-surface-recessed mt-6 flex size-32 items-center justify-center rounded-full border"
      >
        <span
          className="bg-foreground size-16 rounded-full transition-transform duration-(--k-duration-complex) motion-reduce:transition-none"
          style={{ transform: `scale(${state === "speaking" ? 1.25 : state === "listening" ? 1.05 : 0.75})` }}
        />
      </div>
      <SpeechStatus state={state} />
      <ol aria-live="polite" className="min-h-24 w-full flex-1 space-y-2 overflow-auto text-center">
        {lines.map((l, i) => (
          <li key={i} className={l.who === "you" ? "text-muted-foreground" : ""}>
            <span className="sr-only">{l.who === "you" ? x(["You:", "Siz:"]) : x(["Agent:", "Ajan:"])} </span>
            {l.text}
          </li>
        ))}
        {partial && (
          <li className="text-subtle-foreground" aria-hidden>
            {partial}
          </li>
        )}
      </ol>
      <Button
        size="lg"
        variant={active ? "destructive" : "default"}
        onClick={() => (active ? stop() : void talk())}
      >
        {active ? <PhoneOffIcon /> : <MicIcon />}
        {x(active ? ["End", "Bitir"] : ["Talk", "Konuş"])}
      </Button>
      <p className="text-subtle-foreground text-xs">
        {x(["Demo: no microphone is used.", "Demo: mikrofon kullanılmıyor."])}
      </p>
    </div>
  )
}
const events = (x: TextFn): AgentEvent[] => [
  {
    id: "e1",
    title: x(["Read 12 sources", "12 kaynak okundu"]),
    status: "success",
    at: minutesAgo(9),
    detail: x(["Three disagree about buffer size.", "Üçü tampon boyutunda ayrışıyor."]),
  },
  {
    id: "e2",
    title: x(["Edited recorder.tsx", "recorder.tsx düzenlendi"]),
    status: "success",
    at: minutesAgo(5),
  },
  { id: "e3", title: x(["Running tests", "Testler çalışıyor"]), status: "running", at: minutesAgo(1) },
  {
    id: "e4",
    title: x(["Waiting to run a command", "Komut çalıştırmayı bekliyor"]),
    status: "waiting",
    at: minutesAgo(1),
  },
]
const plan = (x: TextFn): PlanStep[] => [
  { id: "1", title: x(["Collect changes", "Değişiklikleri topla"]), status: "success" },
  { id: "2", title: x(["Fix the recorder", "Kaydediciyi düzelt"]), status: "running" },
  { id: "3", title: x(["Review and merge", "İncele ve birleştir"]), status: "pending" },
]
const flatten = (list: AgentNode[]): AgentNode[] => list.flatMap((a) => [a, ...flatten(a.children ?? [])])
const approvalsSeed: PendingApproval[] = [
  {
    id: "a1",
    title: ["Run a command", "Komut çalıştır"],
    description: [
      "Test runner wants to run the recorder tests.",
      "Test runner kaydedici testlerini çalıştırmak istiyor.",
    ],
    detail: "pnpm test recorder",
  },
  {
    id: "a2",
    title: ["Delete 3 files", "3 dosyayı sil"],
    description: [
      "Implementer says they are no longer used.",
      "Implementer artık kullanılmadıklarını söylüyor.",
    ],
    detail: "src/audio/legacy/*.ts",
    destructive: true,
  },
  {
    id: "a3",
    title: ["Open a web page", "Web sayfası aç"],
    description: [
      "Researcher wants to read the MediaRecorder documentation.",
      "Researcher MediaRecorder belgelerini okumak istiyor.",
    ],
    detail: "https://developer.mozilla.org",
  },
]
function useApprovals() {
  const [open, setOpen] = React.useState(approvalsSeed)
  const [log, setLog] = React.useState<{ item: PendingApproval; ok: boolean }[]>([])
  return {
    open,
    log,
    decide: (id: string, ok: boolean) => {
      const item = open.find((a) => a.id === id)
      if (item) {
        setOpen(open.filter((a) => a.id !== id))
        setLog([{ item, ok }, ...log])
      }
    },
  }
}
const calls = (x: TextFn) => [
  {
    id: "c1",
    name: "write_file",
    status: "success" as RunStatus,
    input: { path: "src/recorder.tsx" },
    output: x(["42 lines changed", "42 satır değişti"]),
  },
  { id: "c2", name: "run_command", status: "running" as RunStatus, input: { command: "pnpm test recorder" } },
]

export function AgentDashboardPage() {
  const x = useText()
  const a = useApprovals()
  return (
    <DashboardLayout
      title={x(["Agents", "Ajanlar"])}
      description={x(["What is running, and what needs you.", "Neler çalışıyor ve neler sizi bekliyor."])}
    >
      <MultiAgentStatus agents={flatten(agents)} />
      <StatisticsRow
        metrics={[
          { id: "1", label: ["Running", "Çalışan"], value: "2" },
          { id: "2", label: ["Waiting for you", "Sizi bekleyen"], value: String(a.open.length) },
          { id: "3", label: ["Finished today", "Bugün biten"], value: "14", change: 0.2 },
          {
            id: "4",
            label: ["Cost today", "Bugünkü maliyet"],
            value: "$2.10",
            change: -0.05,
            upIsGood: false,
          },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <AgentActivityPanel agents={agents} events={events(x)} plan={plan(x)} />
        <section>
          <Text variant="subheading" as="h2" className="mb-2">
            {x(["Needs a decision", "Karar bekliyor"])}
          </Text>
          <ToolExecutionPanel calls={[]} approvals={a.open} onDecide={a.decide} />
          {!a.open.length && (
            <p className="text-muted-foreground text-sm">
              {x(["Nothing is waiting.", "Bekleyen bir şey yok."])}
            </p>
          )}
        </section>
      </div>
    </DashboardLayout>
  )
}
const tools: { id: string; label: L; description: L }[] = [
  {
    id: "files",
    label: ["Files", "Dosyalar"],
    description: ["Read and change workspace files", "Çalışma alanı dosyalarını okur ve değiştirir"],
  },
  { id: "web", label: ["Web", "Web"], description: ["Search and open pages", "Sayfa arar ve açar"] },
  {
    id: "shell",
    label: ["Commands", "Komutlar"],
    description: ["Run commands in a sandbox", "Korumalı alanda komut çalıştırır"],
  },
]
export function AgentBuilderPage() {
  const x = useText()
  const [value, setValue] = React.useState<AgentConfig>(() => ({
    name: "Reviewer",
    instructions: x([
      "Read the diff. Report only problems you can explain.",
      "Farkı oku. Yalnızca açıklayabildiğin sorunları bildir.",
    ]),
    tools: ["files"],
    approval: true,
  }))
  const [model, setModel] = React.useState<ModelConfig>({
    model: "local-large",
    temperature: 0.4,
    maxTokens: 2048,
    stream: true,
  })
  const [saved, setSaved] = React.useState(false)
  const chat = useDemoChat()
  return (
    <DualSidebarLayout
      title={value.name || x(["New agent", "Yeni ajan"])}
      primary={
        <div className="p-3">
          <AgentConfigurationPanel
            value={value}
            onValueChange={(v) => {
              setValue(v)
              setSaved(false)
            }}
            tools={tools}
          />
        </div>
      }
      secondary={
        <div className="p-3">
          <Text variant="subheading" as="h2" className="mb-3">
            {x(["Model", "Model"])}
          </Text>
          <ModelConfigurationPanel value={model} onValueChange={setModel} models={models} />
          <Button className="mt-5 w-full" disabled={!value.name.trim()} onClick={() => setSaved(true)}>
            <SaveIcon />
            {x(["Save agent", "Ajanı kaydet"])}
          </Button>
          <p role="status" className="text-success mt-2 text-xs">
            {saved && x(["Saved", "Kaydedildi"])}
          </p>
        </div>
      }
    >
      <ChatPanel
        chat={chat}
        empty={
          <EmptyStatePanel
            title={["Try your agent", "Ajanınızı deneyin"]}
            description={[
              "Changes on the left apply to the next message.",
              "Soldaki değişiklikler sonraki mesajda geçerli olur.",
            ]}
          />
        }
      />
    </DualSidebarLayout>
  )
}
export function AgentMonitorPage() {
  const x = useText()
  const [selected, setSelected] = React.useState("code")
  const agent = flatten(agents).find((a) => a.id === selected)!
  return (
    <InspectorWorkspace
      title={x(["Agent monitor", "Ajan izleme"])}
      primary={
        <AgentActivityPanel
          agents={agents}
          events={[]}
          plan={plan(x)}
          selected={selected}
          onSelect={setSelected}
        />
      }
      secondary={
        <InspectorPanel title={agent.name}>
          <div className="grid gap-4 p-3">
            <PropertyGrid
              rows={[
                { id: "s", label: x(["Task", "Görev"]), value: agent.detail ?? "–" },
                { id: "m", label: "Model", value: "hosted-fast" },
              ]}
            />
            <ContextUsage used={48200} total={128000} />
            <TokenUsage usage={{ input: 48200, output: 6100, cached: 31000 }} />
          </div>
        </InspectorPanel>
      }
    >
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <TaskProgress label={agent.name} value={2} max={3} />
        <AgentTimeline events={events(x)} />
        <ToolExecutionPanel calls={calls(x)} />
      </div>
    </InspectorWorkspace>
  )
}
export function MultiAgentWorkspacePage() {
  const x = useText()
  const a = useDemoChat(),
    b = useDemoChat()
  const pane = (name: string, chat: typeof a) => (
    <section aria-label={name} className="flex h-full flex-col">
      <PanelHeader title={name} />
      <div className="min-h-0 flex-1">
        <ChatPanel
          chat={chat}
          empty={
            <p className="text-muted-foreground p-6 text-center text-sm">
              {x([`Give ${name} a task`, `${name} için görev yazın`])}
            </p>
          }
        />
      </div>
    </section>
  )
  return (
    <MultiPanelWorkspace
      title={x(["Multi-agent workspace", "Çok ajanlı çalışma alanı"])}
      primary={<AgentActivityPanel agents={agents} events={events(x)} />}
      panes={[
        { id: "a", content: pane("Researcher", a) },
        { id: "b", content: pane("Implementer", b) },
      ]}
    />
  )
}
export function ApprovalCenterPage() {
  const x = useText()
  const a = useApprovals()
  return (
    <DashboardLayout
      title={x(["Approvals", "Onaylar"])}
      description={x(["Agents stop here until you decide.", "Ajanlar siz karar verene kadar burada bekler."])}
    >
      <ToolExecutionPanel calls={[]} approvals={a.open} onDecide={a.decide} />
      {!a.open.length && <EmptyStatePanel title={["Nothing to approve", "Onay bekleyen yok"]} />}
      {a.log.length > 0 && (
        <section>
          <Text variant="subheading" as="h2" className="mb-1">
            {x(["Decided", "Karar verilenler"])}
          </Text>
          <ul className="divide-y border-y text-sm">
            {a.log.map((l) => (
              <li key={l.item.id} className="flex justify-between py-2">
                <span>{x(l.item.title)}</span>
                <span className={l.ok ? "text-success" : "text-destructive"}>
                  {x(l.ok ? ["Approved", "Onaylandı"] : ["Declined", "Reddedildi"])}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </DashboardLayout>
  )
}
export function ModelPlaygroundPage() {
  const x = useText()
  const [config, setConfig] = React.useState<ModelConfig>({
    model: "local-large",
    temperature: 0.7,
    maxTokens: 1024,
    stream: true,
  })
  const [system, setSystem] = React.useState(() => x(["Answer briefly.", "Kısa yanıt ver."]))
  const chat = useDemoChat()
  return (
    <InspectorWorkspace
      title={x(["Playground", "Deneme alanı"])}
      secondary={
        <div className="grid gap-4 p-3">
          <ModelConfigurationPanel value={config} onValueChange={setConfig} models={models} />
          <label className="grid gap-1.5 text-sm">
            {x(["System prompt", "Sistem istemi"])}
            <Textarea rows={4} value={system} onChange={(e) => setSystem(e.target.value)} />
          </label>
          <Button variant="outline" size="sm" disabled={!chat.messages.length} onClick={() => chat.reset()}>
            {x(["Clear chat", "Sohbeti temizle"])}
          </Button>
        </div>
      }
    >
      <ChatPanel chat={chat} empty={chatEmpty} />
    </InspectorWorkspace>
  )
}
export function PromptStudioPage() {
  const x = useText()
  const [prompt, setPrompt] = React.useState(() =>
    x([
      "Summarize the text below for {{audience}} in {{sentences}} sentences.\n\n{{text}}",
      "Aşağıdaki metni {{kitle}} için {{sayi}} cümlede özetle.\n\n{{metin}}",
    ]),
  )
  const [versions, setVersions] = React.useState<string[]>([])
  const chat = useDemoChat()
  const last = chat.messages.findLast((m) => m.role === "assistant")
  return (
    <DashboardLayout
      title={x(["Prompt studio", "İstem stüdyosu"])}
      actions={
        <Button
          size="sm"
          variant="outline"
          disabled={versions[0] === prompt}
          onClick={() => setVersions([prompt, ...versions])}
        >
          <SaveIcon />
          {x(["Save version", "Sürüm kaydet"])}
        </Button>
      }
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <PromptEditor
          value={prompt}
          onValueChange={setPrompt}
          running={chat.running}
          onRun={(p) => {
            chat.reset()
            void chat.send(p)
          }}
        />
        <div className="grid content-start gap-6">
          <section aria-live="polite">
            <Text variant="subheading" as="h2" className="mb-2">
              {x(["Result", "Sonuç"])}
            </Text>
            <p className="text-sm whitespace-pre-wrap">
              {last?.content || (
                <span className="text-muted-foreground">
                  {x(["Run the prompt to see a result.", "Sonucu görmek için istemi çalıştırın."])}
                </span>
              )}
            </p>
          </section>
          <section>
            <Text variant="subheading" as="h2" className="mb-1">
              {x(["Versions", "Sürümler"])}
            </Text>
            {versions.length ? (
              versions.map((v, i) => (
                <SidebarItem
                  key={i}
                  trailing={v === prompt ? x(["Current", "Geçerli"]) : undefined}
                  onClick={() => setPrompt(v)}
                >{`v${versions.length - i} · ${v.slice(0, 48)}`}</SidebarItem>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">{x(["No saved versions", "Kayıtlı sürüm yok"])}</p>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  )
}
export function ContextInspectorPage() {
  const x = useText()
  const { number } = useLocale()
  const [parts, setParts] = React.useState(
    () =>
      [
        { id: "s", label: x(["System prompt", "Sistem istemi"]), tokens: 820, fixed: true },
        { id: "t", label: x(["Tool definitions", "Araç tanımları"]), tokens: 3400, fixed: true },
        { id: "f1", label: "recorder.tsx", tokens: 5200 },
        { id: "f2", label: "Release plan.md", tokens: 1100 },
        { id: "m", label: x(["Conversation", "Sohbet"]), tokens: 9600 },
      ] as { id: string; label: string; tokens: number; fixed?: boolean }[],
  )
  const total = parts.reduce((s, p) => s + p.tokens, 0)
  return (
    <DashboardLayout
      title={x(["Context", "Bağlam"])}
      description={x([
        "Everything the model reads before it answers.",
        "Modelin yanıtlamadan önce okuduğu her şey.",
      ])}
    >
      <ContextUsage used={total} total={32768} />
      <ul className="divide-separator divide-y border-y">
        {parts.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="min-w-0 flex-1 truncate">{p.label}</span>
            <span aria-hidden className="bg-muted hidden h-1.5 w-40 overflow-hidden rounded-full sm:block">
              <span
                className="bg-foreground block h-full"
                style={{ width: `${(p.tokens / total) * 100}%` }}
              />
            </span>
            <span className="w-16 text-end text-xs tabular-nums">{number(p.tokens)}</span>
            {p.fixed ? (
              <span className="w-6" />
            ) : (
              <IconButton
                size="xs"
                label={x([`Remove ${p.label}`, `Çıkar: ${p.label}`])}
                onClick={() => setParts(parts.filter((o) => o !== p))}
              >
                <Trash2Icon />
              </IconButton>
            )}
          </li>
        ))}
      </ul>
      <section>
        <Text variant="subheading" as="h2" className="mb-1">
          {x(["Sources used", "Kullanılan kaynaklar"])}
        </Text>
        <SourceList
          sources={[
            { title: "MediaRecorder", url: "https://developer.mozilla.org/docs/Web/API/MediaRecorder" },
            { title: "WAI-ARIA Authoring Practices", url: "https://www.w3.org/WAI/ARIA/apg/" },
          ]}
        />
      </section>
    </DashboardLayout>
  )
}
export function UsageAnalyticsPage() {
  const x = useText()
  const { date } = useLocale()
  const input = series(14, 420, 140),
    output = series(14, 120, 50, 4)
  const data = input.map((v, i) => ({
    day: date(NOW - (13 - i) * 864e5, { day: "numeric", month: "short" }),
    input: v * 1000,
    output: output[i] * 1000,
  }))
  return (
    <DashboardLayout title={x(["Usage", "Kullanım"])}>
      <StatisticsRow
        metrics={[
          { id: "1", label: ["Tokens, 14 days", "Token, 14 gün"], value: "7.6M", change: 0.09 },
          { id: "2", label: ["Cost", "Maliyet"], value: "$38.20", change: 0.04, upIsGood: false },
          { id: "3", label: ["Read from cache", "Önbellekten okunan"], value: "61%", change: 0.12 },
          {
            id: "4",
            label: ["Median response", "Ortanca yanıt"],
            value: "1.8 s",
            change: -0.1,
            upIsGood: false,
          },
        ]}
      />
      <ChartPanel
        title={["Tokens per day", "Günlük token"]}
        data={data}
        index="day"
        height={240}
        series={[
          { key: "input", label: ["Input", "Girdi"] },
          { key: "output", label: ["Output", "Çıktı"] },
        ]}
      />
      <ChartPanel
        title={["By model", "Modele göre"]}
        type="bar"
        index="model"
        data={models.map((m, i) => ({ model: m.name, tokens: [900, 2600, 2900, 1200][i] * 1000 }))}
        series={[{ key: "tokens", label: ["Tokens", "Token"] }]}
      />
    </DashboardLayout>
  )
}
export function ArtifactWorkspacePage() {
  const x = useText()
  const files = [
    {
      id: "a",
      title: "player.tsx",
      kind: "TSX",
      icon: <FileCodeIcon />,
      code: "export function Player({ src }: { src: string }) {\n  return <audio controls src={src} />\n}",
    },
    {
      id: "b",
      title: "summary.md",
      kind: "Markdown",
      icon: <FileTextIcon />,
      code: "# Summary\n\n- Search is faster\n- Recording survives sleep",
    },
  ]
  const [id, setId] = React.useState("a")
  const file = files.find((f) => f.id === id)!
  const chat = useDemoChat()
  return (
    <MultiPanelWorkspace
      title={x(["Artifacts", "Üretilenler"])}
      primary={
        <SidebarSection title={x(["Files", "Dosyalar"])}>
          {files.map((f) => (
            <SidebarItem key={f.id} icon={f.icon} active={f.id === id} onClick={() => setId(f.id)}>
              {f.title}
            </SidebarItem>
          ))}
        </SidebarSection>
      }
      panes={[
        { id: "chat", content: <ChatPanel chat={chat} empty={chatEmpty} /> },
        {
          id: "file",
          content: (
            <div className="h-full overflow-auto p-3">
              <ArtifactPanel title={file.title} kind={file.kind}>
                <Tabs defaultValue="code">
                  <TabsList>
                    <TabsTrigger value="code">{x(["Code", "Kod"])}</TabsTrigger>
                    <TabsTrigger value="info">{x(["Details", "Ayrıntılar"])}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="code">
                    <CodeSnippet code={file.code} />
                  </TabsContent>
                  <TabsContent value="info">
                    <PropertyGrid
                      rows={[
                        { id: "k", label: x(["Kind", "Tür"]), value: file.kind },
                        { id: "l", label: x(["Lines", "Satır"]), value: file.code.split("\n").length },
                      ]}
                    />
                  </TabsContent>
                </Tabs>
              </ArtifactPanel>
            </div>
          ),
        },
      ]}
    />
  )
}
export const pages = {
  "ai-chat": AiChatPage,
  "voice-chat": VoiceChatPage,
  "agent-dashboard": AgentDashboardPage,
  "agent-builder": AgentBuilderPage,
  "agent-monitor": AgentMonitorPage,
  "multi-agent-workspace": MultiAgentWorkspacePage,
  "agent-approval-center": ApprovalCenterPage,
  "model-playground": ModelPlaygroundPage,
  "prompt-studio": PromptStudioPage,
  "context-inspector": ContextInspectorPage,
  "usage-analytics": UsageAnalyticsPage,
  "artifact-workspace": ArtifactWorkspacePage,
}
