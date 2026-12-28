import { useLocale, useText, type AgentNode, type AgentTransport, type ChatMessage } from "@kaiwen-ui/core"
import { MicIcon, PhoneOffIcon, SquarePenIcon } from "lucide-react-native"
import * as React from "react"
import { ScrollView, View } from "react-native"
import { AgentStatus, ChatComposer, ChatList } from "../mobile/ai.tsx"
import { SegmentedControl } from "../mobile/forms.tsx"
import { AudioLevels, MediaPicker, VoiceInput } from "../mobile/media.tsx"
import { IconButton } from "../mobile/navigation.tsx"
import { Button } from "../ui/button.tsx"
import { Icon } from "../ui/icon.tsx"
import { Text } from "../ui/text.tsx"
import { agents, conversation, demoSpeech, levels } from "./data.ts"
import { EmptyState } from "./home.tsx"
import { AudioLayout, ChatLayout, StandardScreen } from "./layouts.tsx"

/** Echoes the question. Replace it with a transport for your own model. */
export const demoTransport: AgentTransport = {
  async *send(messages, { signal }) {
    const text = `You wrote: ${messages.at(-1)?.content ?? ""}. Connect a transport to get real answers.`
    for (const word of text.split(" ")) {
      await new Promise((r) => setTimeout(r, 30))
      if (signal.aborted) return
      yield { type: "text", text: `${word} ` }
    }
  },
}
export function ChatScreen({ transport = demoTransport }: { transport?: AgentTransport }) {
  const x = useText()
  const [messages, setMessages] = React.useState(conversation)
  const [text, setText] = React.useState("")
  const [error, setError] = React.useState("")
  const abort = React.useRef<AbortController | null>(null)
  const [running, setRunning] = React.useState(false)
  React.useEffect(() => () => abort.current?.abort(), [])
  const send = async (content: string) => {
    const ctl = (abort.current = new AbortController())
    const id = `m${messages.length}`
    const next: ChatMessage[] = [...messages, { id, role: "user", content }]
    const answer: ChatMessage = { id: `${id}a`, role: "assistant", content: "", status: "running" }
    setMessages([...next, answer])
    setText("")
    setError("")
    setRunning(true)
    const patch = (p: (m: ChatMessage) => Partial<ChatMessage>) =>
      setMessages((all) => all.map((m) => (m.id === answer.id ? { ...m, ...p(m) } : m)))
    try {
      for await (const part of transport.send(next, { signal: ctl.signal }))
        if (part.type === "text") patch((m) => ({ content: m.content + part.text }))
      patch(() => ({ status: ctl.signal.aborted ? "cancelled" : "success" }))
    } catch {
      patch(() => ({ status: "error" }))
      setError(x(["The answer could not be loaded.", "Yanıt yüklenemedi."]))
    } finally {
      setRunning(false)
    }
  }
  return (
    <ChatLayout
      title={x(["Chat", "Sohbet"])}
      actions={
        <IconButton
          icon={SquarePenIcon}
          label={x(["New chat", "Yeni sohbet"])}
          onPress={() => setMessages([])}
        />
      }
      composer={
        <>
          <Text role="alert" className={error ? "px-4 pb-2 text-sm text-destructive" : "hidden"}>
            {error}
          </Text>
          <ChatComposer
            value={text}
            onValueChange={setText}
            onSend={(t) => void send(t)}
            running={running}
            onStop={() => abort.current?.abort()}
            leading={
              <>
                <MediaPicker
                  sources={{ file: async () => [{ uri: "demo://notes", name: "notes.md" }] }}
                  onPick={(f) => setText(`${text}${f.map((i) => i.name).join(", ")} `)}
                />
                <VoiceInput
                  variant="ghost"
                  className="min-w-0 flex-1"
                  adapter={demoSpeech(x(["Summarize my notes", "Notlarımı özetle"]))}
                  onTranscript={(t) => setText(`${text}${t}`)}
                />
              </>
            }
          />
        </>
      }
    >
      <ChatList
        messages={messages}
        empty={<EmptyState icon={SquarePenIcon} title={x(["Ask a question", "Bir soru sorun"])} />}
      />
    </ChatLayout>
  )
}
export function VoiceChatScreen() {
  const x = useText()
  const [state, setState] = React.useState<"idle" | "listening" | "speaking">("idle")
  const [frame, setFrame] = React.useState(0)
  React.useEffect(() => {
    if (state === "idle") return
    const t = setInterval(() => setFrame((f) => f + 1), 90)
    return () => clearInterval(t)
  }, [state])
  const label = {
    idle: x(["Tap to talk", "Konuşmak için dokunun"]),
    listening: x(["Listening", "Dinliyor"]),
    speaking: x(["Speaking", "Konuşuyor"]),
  }[state]
  return (
    <AudioLayout
      title={x(["Voice chat", "Sesli sohbet"])}
      controls={
        <View className="flex-row justify-center gap-3">
          <Button
            variant={state === "listening" ? "secondary" : "default"}
            onPress={() => setState(state === "listening" ? "speaking" : "listening")}
          >
            <Icon as={MicIcon} className="size-4" />
            <Text>{state === "listening" ? x(["Done talking", "Konuşma bitti"]) : x(["Talk", "Konuş"])}</Text>
          </Button>
          <Button variant="outline" disabled={state === "idle"} onPress={() => setState("idle")}>
            <Icon as={PhoneOffIcon} className="size-4" />
            <Text>{x(["End", "Bitir"])}</Text>
          </Button>
        </View>
      }
    >
      <AudioLevels
        levels={levels.map((_, i) => levels[(i + frame) % levels.length]! * (state === "idle" ? 0.1 : 1))}
        active={state !== "idle"}
        className="h-24"
      />
      <Text role="status" className="text-center text-lg font-medium">
        {label}
      </Text>
      <Text className="text-center text-sm text-muted-foreground">
        {x(["The microphone starts only after you tap Talk.", "Mikrofon yalnızca Konuş'a dokununca açılır."])}
      </Text>
    </AudioLayout>
  )
}
const flat = (nodes: AgentNode[]): AgentNode[] => nodes.flatMap((n) => [n, ...flat(n.children ?? [])])
export function AgentMonitorScreen() {
  const x = useText()
  const { number } = useLocale()
  const list = agents(x)
  const [filter, setFilter] = React.useState("all")
  const [allowed, setAllowed] = React.useState(false)
  const shown =
    filter === "all"
      ? list
      : flat(list)
          .filter((a) => a.status === filter)
          .map((a) => ({ ...a, children: undefined }))
  return (
    <StandardScreen
      title={x(["Agents", "Ajanlar"])}
      subtitle={x([`${number(flat(list).length)} agents`, `${number(flat(list).length)} ajan`])}
      scroll={false}
    >
      <View className="p-4 pb-2">
        <SegmentedControl
          label={x(["Filter", "Süz"])}
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: "all", label: x(["All", "Tümü"]) },
            { value: "running", label: x(["Running", "Çalışan"]) },
            { value: "error", label: x(["Failed", "Hatalı"]) },
          ]}
        />
      </View>
      <ScrollView>
        {shown.map((a) => (
          <AgentStatus key={a.id} agent={a} />
        ))}
        {!allowed && filter === "all" && (
          <View className="m-4 gap-3 rounded-lg border border-border p-3">
            <Text className="text-sm font-medium">
              {x(["Tests wants to run a command", "Tests bir komut çalıştırmak istiyor"])}
            </Text>
            <Text className="font-mono text-xs text-muted-foreground">pnpm test --update</Text>
            <View className="flex-row gap-2">
              <Button size="sm" onPress={() => setAllowed(true)}>
                <Text>{x(["Allow", "İzin ver"])}</Text>
              </Button>
              <Button size="sm" variant="outline" onPress={() => setAllowed(true)}>
                <Text>{x(["Deny", "Reddet"])}</Text>
              </Button>
            </View>
          </View>
        )}
      </ScrollView>
    </StandardScreen>
  )
}
