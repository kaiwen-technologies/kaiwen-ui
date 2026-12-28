import type { AgentTransport, SpeechToTextAdapter, TextToSpeechAdapter } from "@kaiwen/ui-core"
import { wait } from "./data.ts"

/** Demo adapters. They never touch the network or the microphone; swap them for real ones in your app. */
export const createDemoTransport = (reply: (prompt: string) => string, delay = 28): AgentTransport => ({
  async *send(messages, { signal }) {
    yield { type: "status", status: "running" }
    await wait(delay * 8, signal)
    for (const word of reply(messages.at(-1)?.content ?? "").match(/\S+\s*/g) ?? []) {
      await wait(delay, signal)
      yield { type: "text", text: word }
    }
    yield { type: "status", status: "success" }
  },
})
export const createDemoSpeechToText = (phrases: string[], wordDelay = 180): SpeechToTextAdapter => ({
  async start({ onPartial, onFinal, onStateChange }) {
    const abort = new AbortController()
    let partial = ""
    const finish = () => {
      if (partial) onFinal(partial)
      partial = ""
    }
    void (async () => {
      try {
        await wait(250, abort.signal)
        onStateChange("listening")
        for (const phrase of phrases) {
          for (const word of phrase.split(" ")) {
            await wait(wordDelay, abort.signal)
            partial = partial ? `${partial} ${word}` : word
            onPartial(partial)
          }
          finish()
          await wait(400, abort.signal)
        }
        onStateChange("idle")
      } catch {
        /* stopped by the user */
      }
    })()
    return {
      stop: async () => {
        abort.abort()
        finish()
        onStateChange("idle")
      },
      cancel: () => abort.abort(),
    }
  },
})
/** Walks through the speaking states without producing sound. */
export const demoTextToSpeech: TextToSpeechAdapter = {
  async speak(text, { signal, onStateChange }) {
    onStateChange?.("connecting")
    try {
      await wait(300, signal)
      onStateChange?.("speaking")
      await wait(Math.min(6000, text.length * 45), signal)
    } finally {
      onStateChange?.("idle")
    }
  },
}
