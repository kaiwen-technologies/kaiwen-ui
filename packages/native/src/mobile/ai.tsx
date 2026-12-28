import { useT, type AgentNode, type ChatMessage, type RunStatus } from "@kaiwen/ui-core"
import { ArrowUpIcon, SquareIcon } from "lucide-react-native"
import * as React from "react"
import { ActivityIndicator, FlatList, TextInput, View, type ViewProps } from "react-native"
import { cn } from "../lib/utils.ts"
import { useTokens } from "../theme.tsx"
import { Text } from "../ui/text.tsx"
import { IconButton } from "./navigation.tsx"

const tones: Record<RunStatus, string> = {
  idle: "bg-subtle-foreground",
  pending: "bg-subtle-foreground",
  running: "bg-info",
  waiting: "bg-warning",
  success: "bg-success",
  error: "bg-destructive",
  cancelled: "bg-subtle-foreground",
}
export function StatusIndicator({
  status,
  label,
  className,
  ...props
}: { status: RunStatus; label?: string } & ViewProps) {
  const t = useT()
  return (
    <View className={cn("flex-row items-center gap-1.5", className)} {...props}>
      <View aria-hidden className={cn("size-2 rounded-full", tones[status])} />
      <Text className="text-xs text-muted-foreground">{label ?? t(`status.${status}`)}</Text>
    </View>
  )
}
/** One agent, or a nested tree of agents, with live status. */
export function AgentStatus({ agent, level = 0 }: { agent: AgentNode; level?: number }) {
  const t = useT()
  const { colors } = useTokens()
  return (
    <View>
      <View
        accessible
        aria-label={[agent.name, t(`status.${agent.status}`), agent.detail].filter(Boolean).join(", ")}
        className="min-h-(--k-sidebar-row) flex-row items-center gap-3 px-4 py-1.5"
        style={{ paddingStart: 16 + level * 20 }}
      >
        {agent.status === "running" ? (
          <ActivityIndicator size="small" color={colors.info} />
        ) : (
          <View className={cn("mx-1.5 size-2 rounded-full", tones[agent.status])} />
        )}
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-sm">
            {agent.name}
          </Text>
          {agent.detail ? (
            <Text numberOfLines={1} className="text-xs text-muted-foreground">
              {agent.detail}
            </Text>
          ) : null}
        </View>
        <Text className="text-xs text-muted-foreground">{t(`status.${agent.status}`)}</Text>
      </View>
      {agent.children?.map((c) => (
        <AgentStatus key={c.id} agent={c} level={level + 1} />
      ))}
    </View>
  )
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const user = message.role === "user"
  return (
    <View className={cn("px-4 py-1.5", user && "items-end")}>
      <View className={cn("max-w-[88%]", user && "rounded-lg bg-secondary px-3 py-2")}>
        <Text selectable className="text-base leading-6">
          {message.content}
        </Text>
      </View>
      {message.status && message.status !== "success" && (
        <StatusIndicator status={message.status} className="pt-1" />
      )}
    </View>
  )
}
/** Newest message stays visible while the reader is at the end; scrolling up is never interrupted. */
export function ChatList({ messages, empty }: { messages: ChatMessage[]; empty?: React.ReactElement }) {
  const t = useT()
  const list = React.useRef<FlatList<ChatMessage>>(null)
  const atEnd = React.useRef(true)
  return (
    <FlatList
      ref={list}
      data={messages}
      keyExtractor={(m) => m.id}
      renderItem={({ item }) => <MessageBubble message={item} />}
      role="log"
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="py-3"
      scrollEventThrottle={64}
      onScroll={({ nativeEvent: e }) => {
        atEnd.current = e.contentOffset.y + e.layoutMeasurement.height >= e.contentSize.height - 48
      }}
      onContentSizeChange={() => atEnd.current && list.current?.scrollToEnd({ animated: false })}
      ListEmptyComponent={
        empty ?? (
          <View className="items-center gap-1 p-8">
            <Text className="text-base font-medium">{t("chat.start")}</Text>
            <Text className="text-sm text-muted-foreground">{t("chat.startHint")}</Text>
          </View>
        )
      }
    />
  )
}

export interface ChatComposerProps extends ViewProps {
  value: string
  onValueChange: (value: string) => void
  onSend: (text: string) => void
  /** When set, the send button turns into a stop button. */
  onStop?: () => void
  running?: boolean
  /** Attachment or voice controls, in a row under the text. */
  leading?: React.ReactNode
  placeholder?: string
}
export function ChatComposer({
  value,
  onValueChange,
  onSend,
  onStop,
  running,
  leading,
  placeholder,
  className,
  ...props
}: ChatComposerProps) {
  const t = useT()
  const text = value.trim()
  return (
    <View className={cn("border-t border-separator bg-background p-2", className)} {...props}>
      <View
        className={cn(
          "rounded-xl border border-input bg-background web:focus-within:border-ring",
          !leading && "flex-row items-end",
        )}
      >
        <TextInput
          multiline
          value={value}
          onChangeText={onValueChange}
          placeholder={placeholder ?? t("chat.placeholder")}
          aria-label={t("chat.message")}
          className={cn(
            "max-h-36 min-h-(--k-control) px-3 pb-1 pt-2.5 text-base text-foreground web:resize-none web:outline-none placeholder:text-muted-foreground",
            !leading && "flex-1 pb-2.5",
          )}
        />
        <View className="flex-row items-center gap-1 p-1">
          {leading && <View className="min-w-0 flex-1 flex-row items-center">{leading}</View>}
          {running && onStop ? (
            <IconButton
              icon={SquareIcon}
              label={t("chat.stop")}
              onPress={onStop}
              className="rounded-lg bg-primary active:bg-primary/90"
              iconClassName="text-primary-foreground"
            />
          ) : (
            <IconButton
              icon={ArrowUpIcon}
              label={t("chat.send")}
              disabled={!text || running}
              onPress={() => onSend(text)}
              className="rounded-lg bg-primary active:bg-primary/90"
              iconClassName="text-primary-foreground"
            />
          )}
        </View>
      </View>
    </View>
  )
}
