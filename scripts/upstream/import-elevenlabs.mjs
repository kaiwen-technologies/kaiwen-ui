// Imports the ElevenLabs UI components that have no shadcn/ui equivalent.
// Usage: node scripts/upstream/import-elevenlabs.mjs <path-to-elevenlabs-ui-checkout> [--force]
// Provider-coupled components (voice-picker, conversation-bar, mic-selector, speech-input, use-scribe) are
// reimplemented against @kaiwen-ui/core contracts instead; see docs/decisions/0004-provider-independence.md.
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { sources } from "./sources.mjs"

const [checkout, flag] = process.argv.slice(2)
if (!checkout) throw new Error("Pass the path to an elevenlabs/ui checkout.")
const root = `${checkout}/apps/www/registry/elevenlabs-ui`
const files = {
  "ui/waveform.tsx": "audio/waveform.tsx",
  "ui/live-waveform.tsx": "audio/live-waveform.tsx",
  "ui/bar-visualizer.tsx": "audio/bar-visualizer.tsx",
  "ui/matrix.tsx": "audio/matrix.tsx",
  "ui/orb.tsx": "audio/orb.tsx",
  "ui/audio-player.tsx": "audio/audio-player.tsx",
  "ui/scrub-bar.tsx": "audio/scrub-bar.tsx",
  "ui/transcript-viewer.tsx": "audio/transcript-viewer.tsx",
  "hooks/use-transcript-viewer.ts": "audio/use-transcript-viewer.ts",
  "ui/voice-button.tsx": "audio/voice-button.tsx",
  "ui/response.tsx": "ai/response.tsx",
}
const local = new Set(["waveform", "live-waveform", "scrub-bar", "orb", "audio-player"])
for (const [from, to] of Object.entries(files)) {
  const out = `packages/web/src/${to}`
  if (existsSync(out) && flag !== "--force") {
    console.log(`skip ${to} (exists)`)
    continue
  }
  const name = from.replace(/^.*\/|\.tsx?$/g, "")
  const code = readFileSync(`${root}/${from}`, "utf8")
    .replaceAll('"@/lib/utils"', '"../lib/utils.ts"')
    .replace(/"@\/registry\/elevenlabs-ui\/ui\/([\w-]+)"/g, (_, n) =>
      local.has(n) ? `"./${n}.tsx"` : `"../ui/${n}.tsx"`,
    )
    .replace(/"@\/registry\/elevenlabs-ui\/hooks\/([\w-]+)"/g, '"./$1.ts"')
    .replace(
      /import \* as SliderPrimitive from "@radix-ui\/react-slider"/,
      'import { Slider as SliderPrimitive } from "radix-ui"',
    )
    .replace(/\bh-4 w-4\b/g, "size-3.5")
    .replace(/shadow-(sm|md|lg)\b/g, "shadow-floating")
  writeFileSync(out, `// Adapted from ElevenLabs UI (MIT): ${sources.elevenlabs.docs(name)}\n${code}`)
}
