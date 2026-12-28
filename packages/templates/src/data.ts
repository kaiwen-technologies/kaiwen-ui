/** Mock data shared by templates. Fictional people use example domains. */
import type { AgentNode, RunStatus, SelectorOption, TranscriptSegment, VoiceOption } from "@kaiwen-ui/core"
import type { L } from "./text.ts"

/** Fixed clock, so previews, tests and screenshots stay stable. */
export const NOW = Date.UTC(2026, 2, 12, 13, 45)
export const minutesAgo = (m: number) => NOW - m * 60_000
export const people = [
  { id: "p1", name: "Deniz Arslan", email: "deniz@example.com" },
  { id: "p2", name: "Maya Lindqvist", email: "maya@example.com" },
  { id: "p3", name: "Tomás Rivera", email: "tomas@example.com" },
  { id: "p4", name: "Aiko Tanaka", email: "aiko@example.com" },
  { id: "p5", name: "Selin Yurt", email: "selin@example.com" },
  { id: "p6", name: "Jonas Weber", email: "jonas@example.com" },
  { id: "p7", name: "Priya Nair", email: "priya@example.com" },
  { id: "p8", name: "Emre Kaya", email: "emre@example.com" },
] as const
export const models: SelectorOption[] = [
  { id: "local-small", name: "Local Small", description: "8k context", group: "Local" },
  { id: "local-large", name: "Local Large", description: "32k context", group: "Local" },
  { id: "hosted-fast", name: "Hosted Fast", description: "128k context", group: "Hosted" },
  { id: "hosted-deep", name: "Hosted Deep", description: "200k context", group: "Hosted" },
]
export const voices: VoiceOption[] = [
  { id: "v1", name: "Ada", description: "Calm, narration", labels: ["en", "narration"] },
  { id: "v2", name: "Mert", description: "Warm, conversational", labels: ["tr", "conversation"] },
  { id: "v3", name: "Iris", description: "Bright, assistant", labels: ["en", "assistant"] },
  { id: "v4", name: "Defne", description: "Clear, news", labels: ["tr", "news"] },
]
export const agents: AgentNode[] = [
  {
    id: "lead",
    name: "Planner",
    status: "running",
    detail: "Splitting the release checklist",
    children: [
      { id: "research", name: "Researcher", status: "success", detail: "12 sources read" },
      {
        id: "code",
        name: "Implementer",
        status: "running",
        detail: "Editing 3 files",
        children: [{ id: "test", name: "Test runner", status: "waiting", detail: "Needs approval" }],
      },
      { id: "review", name: "Reviewer", status: "pending" },
    ],
  },
]
export const transcript: { segment: TranscriptSegment; tr: string }[] = [
  {
    segment: {
      id: "s1",
      speaker: "Deniz",
      start: 0,
      end: 4.2,
      text: "Let's look at what changed in the audio pipeline this week.",
    },
    tr: "Bu hafta ses hattında neler değiştiğine bakalım.",
  },
  {
    segment: {
      id: "s2",
      speaker: "Maya",
      start: 4.2,
      end: 9.6,
      text: "Buffering is stable now, and the first word appears in about three hundred milliseconds.",
    },
    tr: "Tamponlama artık kararlı ve ilk kelime yaklaşık üç yüz milisaniyede görünüyor.",
  },
  {
    segment: {
      id: "s3",
      speaker: "Deniz",
      start: 9.6,
      end: 13.8,
      text: "Good. Did we keep punctuation for Turkish as well?",
    },
    tr: "Güzel. Türkçe için noktalamayı da koruduk mu?",
  },
  {
    segment: {
      id: "s4",
      speaker: "Maya",
      start: 13.8,
      end: 19.5,
      text: "Yes, and numbers are written the way each language expects.",
    },
    tr: "Evet, sayılar da her dilin beklediği biçimde yazılıyor.",
  },
]
/** Deterministic pseudo-random levels for static waveforms. */
export const levels = (n: number, seed = 7) =>
  Array.from(
    { length: n },
    (_, i) => Math.abs(Math.sin((i + seed) * 0.37) * 0.55 + Math.sin((i + seed) * 1.13) * 0.35) + 0.06,
  )
export const series = (n: number, base: number, swing: number, seed = 1) =>
  Array.from({ length: n }, (_, i) =>
    Math.round(base + Math.sin((i + seed) * 0.9) * swing + Math.cos((i + seed) * 0.35) * swing * 0.6),
  )
export const statusLabel: Record<RunStatus, L> = {
  idle: ["Idle", "Boşta"],
  pending: ["Pending", "Bekliyor"],
  running: ["Running", "Çalışıyor"],
  waiting: ["Waiting", "Onay bekliyor"],
  success: ["Done", "Tamamlandı"],
  error: ["Failed", "Başarısız"],
  cancelled: ["Cancelled", "İptal edildi"],
}
export const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer)
        reject(new DOMException("Aborted", "AbortError"))
      },
      { once: true },
    )
  })
