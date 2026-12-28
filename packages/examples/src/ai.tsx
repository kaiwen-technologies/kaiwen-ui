import * as React from "react"
import {
  ToolCall,
  AgentActivity,
  AgentSelector,
  AgentStatus,
  AgentTimeline,
  AgentTree,
  ApprovalRequest,
  ArtifactPreview,
  ChatMessage,
  Citation,
  ConnectionStatus,
  ContextUsage,
  Conversation,
  ConversationBranch,
  ConversationControls,
  CostIndicator,
  ExecutionPlan,
  FileAttachment,
  ModelSelector,
  MultiAgentStatus,
  OptionSelector,
  PromptComposer,
  ProviderSelector,
  ReasoningSummary,
  SourceList,
  StatusIcon,
  StreamingMessage,
  TaskProgress,
  TokenUsage,
  ToolResult,
} from "@kaiwen-ui/web/ai"
import { Button } from "@kaiwen-ui/web"
import type { AgentNode } from "@kaiwen-ui/core"

const agents: AgentNode[] = [
  {
    id: "lead",
    name: "Lead",
    status: "running",
    detail: "Release 2.4",
    children: [
      {
        id: "research",
        name: "Researcher",
        status: "success",
        detail: "Read 14 files",
        children: [
          { id: "docs-search", name: "Docs search", status: "success", detail: "6 results" },
          { id: "code-search", name: "Code search", status: "success", detail: "31 matches" },
        ],
      },
      { id: "tests", name: "Test writer", status: "running", detail: "Step 3 of 5" },
      { id: "docs", name: "Docs", status: "waiting", detail: "Wants to edit README.md" },
      { id: "deploy", name: "Deploy", status: "pending", detail: "After the tests" },
    ],
  },
]
const at = Date.UTC(2026, 2, 12, 13, 45)
const events = [
  { id: "1", title: "Read 4 files", status: "success" as const, at: at - 60_000 },
  { id: "2", title: "Running tests", status: "running" as const, at },
]

export const AgentActivityExample = () => <AgentActivity events={events} limit={5} />
export const AgentTimelineExample = () => <AgentTimeline events={events} />
export const AgentTreeExample = () => {
  const [selected, setSelected] = React.useState("tests")
  return <AgentTree agents={agents} selected={selected} onSelect={setSelected} />
}
export const MultiAgentStatusExample = () => <MultiAgentStatus agents={agents} />
export const AgentStatusExample = () => (
  <AgentStatus name="Test writer" status="running" detail="Step 3 of 5" />
)
export const StatusIconExample = () => (
  <div className="flex gap-3">
    <StatusIcon status="running" />
    <StatusIcon status="success" />
    <StatusIcon status="waiting" />
    <StatusIcon status="error" />
  </div>
)
export const AgentSelectorExample = () => {
  const [id, setId] = React.useState("reviewer")
  return (
    <AgentSelector
      value={id}
      onValueChange={setId}
      options={[
        { id: "reviewer", name: "Reviewer" },
        { id: "writer", name: "Writer" },
      ]}
    />
  )
}
export const ModelSelectorExample = () => {
  const [id, setId] = React.useState("small")
  return (
    <ModelSelector
      value={id}
      onValueChange={setId}
      options={[
        { id: "small", name: "Small", description: "Fast answers", group: "General" },
        { id: "large", name: "Large", description: "Long tasks", group: "General" },
      ]}
    />
  )
}
export const ProviderSelectorExample = () => {
  const [id, setId] = React.useState("local")
  return (
    <ProviderSelector
      value={id}
      onValueChange={setId}
      options={[
        { id: "local", name: "Local" },
        { id: "hosted", name: "Hosted" },
      ]}
    />
  )
}
export const OptionSelectorExample = () => {
  const [id, setId] = React.useState("standard")
  return (
    <OptionSelector
      label="Quality"
      value={id}
      onValueChange={setId}
      options={[
        { id: "standard", name: "Standard" },
        { id: "high", name: "High" },
      ]}
    />
  )
}
export function ApprovalRequestExample() {
  const [decision, setDecision] = React.useState<"approved" | "denied">()
  return (
    <ApprovalRequest
      title="Delete 3 files"
      description="The agent wants to remove unused fixtures."
      destructive
      decision={decision}
      onApprove={() => setDecision("approved")}
      onDeny={() => setDecision("denied")}
    />
  )
}
export const ArtifactPreviewExample = () => (
  <ArtifactPreview title="summary.md" kind="Markdown">
    <div className="grid gap-2 p-4 text-sm">
      <p className="font-medium">Three risks</p>
      <ul className="list-disc ps-5">
        <li>The sync server is slow</li>
        <li>One test depends on the time zone</li>
        <li>The notes are not translated yet</li>
      </ul>
    </div>
  </ArtifactPreview>
)
export const ChatMessageExample = () => (
  <div className="grid gap-4">
    <ChatMessage message={{ role: "user", content: "Did the build finish?" }} />
    <ChatMessage
      message={{
        role: "assistant",
        content: "Yes, in 42 seconds. All 128 tests passed and the bundle is 3 kB smaller than yesterday.",
      }}
    />
  </div>
)
export const ConversationExample = () => (
  <Conversation
    className="h-72 rounded-lg border"
    messages={[
      { id: "1", role: "user", content: "Why did the build fail?" },
      {
        id: "2",
        role: "assistant",
        content: "A snapshot changed in the header test. The new height is 42 px.",
      },
      { id: "3", role: "user", content: "Is that on purpose?" },
      {
        id: "4",
        role: "assistant",
        content: "Yes, the header follows the density now. I can update the snapshot.",
      },
    ]}
  />
)
export const ConversationBranchExample = () => {
  const [n, setN] = React.useState(1)
  return <ConversationBranch current={n} total={3} onChange={setN} />
}
export const ConversationControlsExample = () => (
  <div className="grid gap-1.5 text-sm">
    A snapshot changed in the header test.
    <ConversationControls text="A snapshot changed in the header test." onRegenerate={() => {}} />
  </div>
)
export const CitationExample = () => (
  <p className="text-sm">
    Compact spacing speeds up scanning
    <Citation
      index={1}
      source={{
        title: "Density study",
        url: "https://example.com/density",
        excerpt: "Readers found items faster.",
      }}
    />
    .
  </p>
)
export const SourceListExample = () => (
  <SourceList
    sources={[{ title: "Density study", url: "https://example.com/density" }, { title: "Interview notes" }]}
  />
)
export const ConnectionStatusExample = () => (
  <div className="flex gap-4">
    <ConnectionStatus state="online" />
    <ConnectionStatus state="connecting" />
    <ConnectionStatus state="offline" />
  </div>
)
export const ContextUsageExample = () => <ContextUsage used={48_200} total={200_000} />
export const TokenUsageExample = () => <TokenUsage usage={{ input: 12_400, output: 1_830, cached: 9_000 }} />
export const CostIndicatorExample = () => <CostIndicator amount={0.042} currency="USD" />
export const ExecutionPlanExample = () => (
  <ExecutionPlan
    title="Plan"
    steps={[
      { id: "1", title: "Read the failing test", status: "success" },
      { id: "2", title: "Update the snapshot", status: "running" },
      { id: "3", title: "Run all tests", status: "pending" },
    ]}
  />
)
export const TaskProgressExample = () => (
  <TaskProgress label="Indexing" value={64} max={120} status="running" />
)
export const FileAttachmentExample = () => (
  <FileAttachment name="report.pdf" detail="2.4 MB" onRemove={() => {}} />
)
export const PromptComposerExample = () => {
  const [sent, setSent] = React.useState("")
  return (
    <div className="w-full max-w-lg">
      <PromptComposer onSubmit={setSent} />
      <p role="status" className="text-muted-foreground mt-2 text-xs">
        {sent && `Sent: ${sent}`}
      </p>
    </div>
  )
}
export const ReasoningSummaryExample = () => (
  <ReasoningSummary>The failing test expects a sorted list.</ReasoningSummary>
)
export function StreamingMessageExample() {
  const [run, setRun] = React.useState(0)
  const stream = React.useMemo(() => {
    async function* words() {
      for (const word of "The cache key includes the commit hash, so every build starts cold.".split(" ")) {
        await new Promise((r) => setTimeout(r, 60))
        yield `${word} `
      }
    }
    return run >= 0 ? words() : words()
  }, [run])
  return (
    <div className="grid gap-2">
      <StreamingMessage key={run} stream={stream} />
      <Button size="sm" variant="outline" className="justify-self-start" onClick={() => setRun(run + 1)}>
        Replay
      </Button>
    </div>
  )
}
export const ToolCallExample = () => (
  <ToolCall
    name="read_file"
    status="success"
    input={{ path: "src/index.ts" }}
    output="24 lines"
    defaultOpen
  />
)
export const ToolResultExample = () => <ToolResult output={{ passed: 128, failed: 0 }} />
