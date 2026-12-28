/** Data contracts shared by web and native audio, speech and agent components. No provider types leak in here. */
export type RunStatus = "idle" | "pending" | "running" | "waiting" | "success" | "error" | "cancelled"
export type SpeechState = "idle" | "connecting" | "listening" | "thinking" | "speaking" | "error"
export type ConnectionState = "online" | "connecting" | "offline"

export interface ChatMessage {
  id: string
  role: "user" | "assistant" | "system" | "tool"
  content: string
  createdAt?: number
  status?: RunStatus
}
export interface TranscriptSegment {
  id: string
  text: string
  /** Seconds from the start of the recording. */
  start: number
  end: number
  speaker?: string
  final?: boolean
}
export interface VoiceOption {
  id: string
  name: string
  description?: string
  labels?: string[]
  previewUrl?: string
}
export interface SelectorOption {
  id: string
  name: string
  description?: string
  group?: string
  disabled?: boolean
}
export interface AgentNode {
  id: string
  name: string
  status: RunStatus
  detail?: string
  children?: AgentNode[]
}

/** Implement this for any STT engine: local model, WebSocket service or hosted API. */
export interface SpeechToTextAdapter {
  start(handlers: {
    onPartial: (text: string) => void
    onFinal: (text: string) => void
    onStateChange: (state: SpeechState) => void
    onError: (error: Error) => void
  }): Promise<SpeechSession>
}
export interface SpeechSession {
  stop(): Promise<void>
  cancel(): void
}
/** Implement this for any TTS engine. */
export interface TextToSpeechAdapter {
  speak(
    text: string,
    options: { voiceId?: string; signal?: AbortSignal; onStateChange?: (s: SpeechState) => void },
  ): Promise<void>
}
/** Implement this for any chat or agent backend. */
export interface AgentTransport {
  send(
    messages: ChatMessage[],
    options: { signal: AbortSignal },
  ): AsyncIterable<{ type: "text"; text: string } | { type: "status"; status: RunStatus }>
}
