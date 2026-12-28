import type { AgentNode, ChatMessage, L, SpeechState, SpeechToTextAdapter, TextFn } from "@kaiwen-ui/core"
import type { RecorderAdapter } from "../mobile/media.tsx"

/** Fixed clock so previews and screenshots do not change from day to day. */
export const NOW = Date.UTC(2026, 2, 12, 13, 45)
export const minutesAgo = (m: number) => NOW - m * 60_000
export const people = ["Ada Aksoy", "Deniz Kaya", "Mert Yıldız", "Elif Demir", "Jonas Weber"]
export const levels = Array.from({ length: 48 }, (_, i) =>
  Math.abs(Math.sin(i * 0.37) * 0.6 + Math.sin(i * 1.13) * 0.35),
)
export const agents = (x: TextFn): AgentNode[] => [
  {
    id: "lead",
    name: "Lead",
    status: "running",
    detail: x(["Planning the release", "Yayını planlıyor"]),
    children: [
      { id: "code", name: "Code", status: "running", detail: x(["Editing 3 files", "3 dosyayı düzenliyor"]) },
      { id: "tests", name: "Tests", status: "waiting", detail: x(["Waiting for approval", "Onay bekliyor"]) },
    ],
  },
  {
    id: "docs",
    name: "Docs",
    status: "success",
    detail: x(["Changelog written", "Değişiklik günlüğü yazıldı"]),
  },
  { id: "deploy", name: "Deploy", status: "error", detail: x(["Token expired", "Anahtarın süresi doldu"]) },
]
export const conversation: ChatMessage[] = [
  { id: "1", role: "user", content: "Why did the build fail?" },
  {
    id: "2",
    role: "assistant",
    content:
      "A snapshot changed in the header test. The new spacing is intended, so the snapshot needs an update.",
  },
]
export const transcript: { id: string; speaker: string; at: number; text: L }[] = [
  {
    id: "1",
    speaker: "Ada",
    at: 0,
    text: ["We ship on Thursday if the audio tests pass.", "Ses testleri geçerse perşembe yayınlıyoruz."],
  },
  {
    id: "2",
    speaker: "Deniz",
    at: 6,
    text: ["Two devices are still missing from the list.", "Listede hâlâ iki cihaz eksik."],
  },
  {
    id: "3",
    speaker: "Ada",
    at: 12,
    text: ["I will add them this afternoon.", "Onları bu öğleden sonra eklerim."],
  },
]
/** Demo adapters. Replace them with createExpoRecorder and your own speech service. */
export const demoRecorder = (): RecorderAdapter => {
  let timer: ReturnType<typeof setInterval> | undefined
  let started = 0
  let level: (l: number) => void = () => {}
  const run = () => {
    let i = 0
    timer = setInterval(() => level(levels[i++ % levels.length]!), 90)
  }
  return {
    async start(onLevel) {
      level = onLevel
      started = Date.now()
      run()
    },
    async pause() {
      clearInterval(timer)
    },
    async resume() {
      run()
    },
    async stop() {
      clearInterval(timer)
      return { uri: "demo://recording", duration: (Date.now() - started) / 1000 }
    },
  }
}
export const demoSpeech = (phrase: string): SpeechToTextAdapter => ({
  async start({ onPartial, onFinal, onStateChange }) {
    const words = phrase.split(" ")
    let i = 0
    const set = (s: SpeechState) => onStateChange(s)
    set("listening")
    const timer = setInterval(() => {
      i += 1
      onPartial(words.slice(0, i).join(" "))
      if (i >= words.length) end(true)
    }, 160)
    const end = (done: boolean) => {
      clearInterval(timer)
      if (done) onFinal(phrase)
      set("idle")
    }
    return { stop: async () => end(true), cancel: () => end(false) }
  },
})
