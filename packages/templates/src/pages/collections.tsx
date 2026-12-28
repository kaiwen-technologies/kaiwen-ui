"use client"

import {
  AudioLinesIcon,
  BlocksIcon,
  BookmarkIcon,
  BotIcon,
  BoxIcon,
  FileIcon,
  PaletteIcon,
  PuzzleIcon,
} from "lucide-react"
import * as React from "react"
import { minutesAgo, people } from "../data.ts"
import type { L } from "../text.ts"
import {
  CollectionPage,
  type Cell,
  type CollectionSpec,
  type ColumnSpec,
  type Row,
  type RowAction,
} from "./collection.tsx"

/** Rows from a compact table: the first cell becomes the id. */
export const toRows = (keys: string[], list: Cell[][]): Row[] =>
  list.map((cells) => ({ id: String(cells[0]), ...Object.fromEntries(keys.map((k, i) => [k, cells[i]])) }))
const DAY = 1440
const col = (
  key: string,
  label: L,
  type?: ColumnSpec["type"],
  values?: ColumnSpec["values"],
): ColumnSpec => ({ key, label, type, values })
const badge = (key: string, label: L, values: NonNullable<ColumnSpec["values"]>) =>
  col(key, label, "badge", values)
const name = col("name", ["Name", "Ad"])
const remove = (label: L, confirm: L): RowAction => ({
  id: "remove",
  label,
  destructive: true,
  confirm,
  run: () => null,
})
const set = (id: string, label: L, patch: Record<string, Cell>, when?: RowAction["when"]): RowAction => ({
  id,
  label,
  when,
  run: (r) => ({ ...r, ...patch }),
})
const runStatus = {
  running: { label: ["Running", "Çalışıyor"] as L },
  success: { label: ["Succeeded", "Başarılı"] as L, tone: "secondary" as const },
  error: { label: ["Failed", "Başarısız"] as L, tone: "destructive" as const },
  queued: { label: ["Queued", "Sırada"] as L },
  cancelled: { label: ["Cancelled", "İptal edildi"] as L },
}
const onOff = {
  on: { label: ["Enabled", "Etkin"] as L, tone: "secondary" as const },
  off: { label: ["Disabled", "Devre dışı"] as L },
}
const toggles = [
  set("enable", ["Enable", "Etkinleştir"], { status: "on" }, (r) => r.status === "off"),
  set("disable", ["Disable", "Devre dışı bırak"], { status: "off" }, (r) => r.status === "on"),
]
const nameField = { name: "name", label: ["Name", "Ad"] as L, required: true }

const extensions: Cell[][] = [
  [
    "Outline Plus",
    "Collapsible outline for long documents",
    "editor",
    "Northwind",
    4.7,
    18200,
    "installed",
    "1.4.0",
    "1.5.0",
  ],
  [
    "Mermaid Preview",
    "Shows diagrams next to the text",
    "editor",
    "Field Tools",
    4.8,
    40300,
    "installed",
    "2.1.0",
    "2.1.0",
  ],
  [
    "Voice Memo Inbox",
    "Turns recordings into notes",
    "audio",
    "Quiet Audio",
    4.4,
    9100,
    "available",
    "0.9.2",
    "0.9.2",
  ],
  [
    "Citation Manager",
    "Keeps sources beside your text",
    "research",
    "Northwind",
    4.6,
    22100,
    "available",
    "3.0.1",
    "3.0.1",
  ],
  [
    "Local Transcriber",
    "Speech to text on this device",
    "audio",
    "Quiet Audio",
    4.5,
    15400,
    "installed",
    "1.0.3",
    "1.2.0",
  ],
  [
    "Agent Recorder",
    "Replays what an agent did",
    "agents",
    "Field Tools",
    4.2,
    5200,
    "available",
    "0.4.0",
    "0.4.0",
  ],
]
const extensionKeys = [
  "name",
  "summary",
  "category",
  "author",
  "rating",
  "installs",
  "state",
  "version",
  "latest",
]
const category = badge("category", ["Category", "Kategori"], {
  editor: { label: ["Editor", "Düzenleyici"] },
  audio: { label: ["Audio", "Ses"] },
  research: { label: ["Research", "Araştırma"] },
  agents: { label: ["Agents", "Ajanlar"] },
})
const extensionState = badge("state", ["Status", "Durum"], {
  installed: { label: ["Installed", "Yüklü"], tone: "secondary" },
  available: { label: ["Available", "Yüklenebilir"] },
})
const summary = col("summary", ["Summary", "Özet"])
const install = set("install", ["Install", "Yükle"], { state: "installed" }, (r) => r.state === "available")
const uninstall: RowAction = {
  ...set("uninstall", ["Uninstall", "Kaldır"], { state: "available" }, (r) => r.state === "installed"),
  confirm: [
    "Its settings are kept, so you can install it again later.",
    "Ayarları saklanır; sonra yeniden yükleyebilirsiniz.",
  ],
}
const extensionColumns = [
  name,
  summary,
  category,
  col("rating", ["Rating", "Puan"], "number"),
  col("installs", ["Installs", "Yükleme"], "number"),
  extensionState,
]

export const collections = {
  "file-manager": {
    title: ["Files", "Dosyalar"],
    primary: "name",
    icon: <FileIcon />,
    views: ["table", "list", "grid"],
    filters: ["kind"],
    columns: [
      name,
      badge("kind", ["Kind", "Tür"], {
        note: { label: ["Note", "Not"] },
        audio: { label: ["Audio", "Ses"] },
        image: { label: ["Image", "Görsel"] },
        data: { label: ["Data", "Veri"] },
      }),
      col("size", ["Size", "Boyut"], "bytes"),
      col("changed", ["Changed", "Değişiklik"], "ago"),
    ],
    rows: toRows(
      ["name", "kind", "size", "changed"],
      [
        ["Release plan.md", "note", 14200, minutesAgo(12)],
        ["Interview 04.wav", "audio", 48_200_000, minutesAgo(190)],
        ["Wireframe.png", "image", 820_000, minutesAgo(DAY)],
        ["Survey.csv", "data", 96_400, minutesAgo(3 * DAY)],
        ["Reading list.md", "note", 3100, minutesAgo(9 * DAY)],
      ],
    ),
    actions: [
      { id: "copy", label: ["Duplicate", "Çoğalt"], run: (r) => ({ ...r }) },
      remove(
        ["Move to trash", "Çöpe taşı"],
        ["You can restore it for 30 days.", "30 gün içinde geri alabilirsiniz."],
      ),
    ],
    create: {
      label: ["New note", "Yeni not"],
      fields: [nameField],
      row: (v) => ({ name: `${v.name}.md`, kind: "note", size: 0, changed: minutesAgo(0) }),
    },
  },
  "bookmark-manager": {
    title: ["Bookmarks", "Yer imleri"],
    primary: "name",
    secondary: "url",
    icon: <BookmarkIcon />,
    views: ["list", "grid", "table"],
    filters: ["folder"],
    columns: [
      name,
      col("url", ["Address", "Adres"]),
      badge("folder", ["Folder", "Klasör"], {
        read: { label: ["Read later", "Sonra oku"] },
        ref: { label: ["Reference", "Başvuru"] },
        tools: { label: ["Tools", "Araçlar"] },
      }),
      col("added", ["Added", "Eklenme"], "ago"),
    ],
    rows: toRows(
      ["name", "url", "folder", "added"],
      [
        ["WAI-ARIA patterns", "www.w3.org/WAI/ARIA/apg", "ref", minutesAgo(400)],
        ["MDN: Intl", "developer.mozilla.org", "ref", minutesAgo(2 * DAY)],
        ["Typography notes", "example.com/type", "read", minutesAgo(5 * DAY)],
        ["Color contrast checker", "example.org/contrast", "tools", minutesAgo(20 * DAY)],
      ],
    ),
    actions: [
      set("later", ["Read later", "Sonra oku"], { folder: "read" }, (r) => r.folder !== "read"),
      remove(
        ["Delete", "Sil"],
        [
          "The bookmark is removed. The page itself is not affected.",
          "Yer imi silinir. Sayfanın kendisi etkilenmez.",
        ],
      ),
    ],
    create: {
      label: ["Add bookmark", "Yer imi ekle"],
      fields: [nameField, { name: "url", type: "url", label: ["Address", "Adres"], required: true }],
      row: (v) => ({ name: v.name, url: v.url, folder: "read", added: minutesAgo(0) }),
    },
  },

  "agent-manager": {
    title: ["Agents", "Ajanlar"],
    description: [
      "Turn agents on, off, or create a new one.",
      "Ajanları açın, kapatın ya da yenisini oluşturun.",
    ],
    primary: "name",
    secondary: "role",
    icon: <BotIcon />,
    views: ["list", "table"],
    filters: ["status", "model"],
    columns: [
      name,
      col("role", ["Role", "Görev"]),
      col("model", ["Model", "Model"], "code"),
      badge("status", ["Status", "Durum"], onOff),
      col("runs", ["Runs", "Çalışma"], "number"),
      col("last", ["Last run", "Son çalışma"], "ago"),
    ],
    rows: toRows(
      ["name", "role", "model", "status", "runs", "last"],
      [
        ["Researcher", "Reads sources and cites them", "hosted-deep", "on", 214, minutesAgo(6)],
        ["Implementer", "Edits code in a worktree", "hosted-fast", "on", 542, minutesAgo(2)],
        ["Reviewer", "Checks changes before merge", "hosted-deep", "on", 318, minutesAgo(55)],
        ["Archivist", "Tags and files old notes", "local-small", "off", 37, minutesAgo(12 * DAY)],
      ],
    ),
    actions: [
      ...toggles,
      remove(["Delete agent", "Ajanı sil"], ["Its run history is kept.", "Çalışma geçmişi saklanır."]),
    ],
    create: {
      label: ["New agent", "Yeni ajan"],
      fields: [nameField, { name: "role", label: ["Role", "Görev"], required: true }],
      row: (v) => ({
        name: v.name,
        role: v.role,
        model: "local-large",
        status: "on",
        runs: 0,
        last: undefined,
      }),
    },
  },
  "model-manager": {
    title: ["Models", "Modeller"],
    primary: "name",
    icon: <BoxIcon />,
    views: ["table", "grid"],
    filters: ["state"],
    columns: [
      name,
      badge("state", ["Status", "Durum"], {
        loaded: { label: ["In memory", "Bellekte"], tone: "secondary" },
        ready: { label: ["Downloaded", "İndirildi"] },
        remote: { label: ["Not downloaded", "İndirilmedi"] },
      }),
      col("size", ["Size", "Boyut"], "bytes"),
      col("context", ["Context", "Bağlam"], "number"),
      col("speed", ["Tokens/s", "Token/sn"], "number"),
    ],
    rows: toRows(
      ["name", "state", "size", "context", "speed"],
      [
        ["Local Small", "loaded", 2_100_000_000, 8192, 84],
        ["Local Large", "ready", 9_400_000_000, 32768, 31],
        ["Local Vision", "remote", 6_200_000_000, 16384, undefined],
        ["Local Speech", "ready", 1_500_000_000, undefined, undefined],
      ],
    ),
    actions: [
      set("load", ["Load", "Belleğe al"], { state: "loaded" }, (r) => r.state === "ready"),
      set("unload", ["Unload", "Bellekten çıkar"], { state: "ready" }, (r) => r.state === "loaded"),
      set("download", ["Download", "İndir"], { state: "ready" }, (r) => r.state === "remote"),
      {
        ...set("delete", ["Delete files", "Dosyaları sil"], { state: "remote" }, (r) => r.state !== "remote"),
        destructive: true,
        confirm: [
          "You need to download the model again to use it.",
          "Kullanmak için modeli yeniden indirmeniz gerekir.",
        ],
      },
    ],
  },
  "prompt-library": {
    title: ["Prompts", "İstemler"],
    primary: "name",
    secondary: "summary",
    views: ["list", "table"],
    filters: ["tag"],
    columns: [
      name,
      summary,
      badge("tag", ["Tag", "Etiket"], {
        writing: { label: ["Writing", "Yazı"] },
        code: { label: ["Code", "Kod"] },
        research: { label: ["Research", "Araştırma"] },
      }),
      col("uses", ["Uses", "Kullanım"], "number"),
      col("edited", ["Edited", "Düzenleme"], "ago"),
    ],
    rows: toRows(
      ["name", "summary", "tag", "uses", "edited"],
      [
        ["Plain summary", "Summarize {{text}} for someone new to the topic", "writing", 128, minutesAgo(300)],
        ["Review a diff", "Find bugs in {{diff}} and explain each one", "code", 96, minutesAgo(DAY)],
        ["Compare sources", "List where {{sources}} disagree", "research", 41, minutesAgo(4 * DAY)],
        ["Meeting notes", "Turn {{transcript}} into decisions and tasks", "writing", 73, minutesAgo(7 * DAY)],
      ],
    ),
    actions: [
      remove(
        ["Delete", "Sil"],
        [
          "This prompt is removed for everyone in the workspace.",
          "Bu istem çalışma alanındaki herkes için silinir.",
        ],
      ),
    ],
    create: {
      label: ["New prompt", "Yeni istem"],
      fields: [nameField, { name: "summary", type: "textarea", label: ["Prompt", "İstem"], required: true }],
      row: (v) => ({ name: v.name, summary: v.summary, tag: "writing", uses: 0, edited: minutesAgo(0) }),
    },
  },
  "tool-manager": {
    title: ["Tools", "Araçlar"],
    description: [
      "What agents may use, and when they must ask.",
      "Ajanların neleri kullanabileceği ve ne zaman sorması gerektiği.",
    ],
    primary: "name",
    secondary: "summary",
    filters: ["access"],
    columns: [
      col("name", ["Tool", "Araç"], "code"),
      summary,
      badge("access", ["Access", "Erişim"], {
        allow: { label: ["Allowed", "İzinli"], tone: "secondary" },
        ask: { label: ["Ask first", "Önce sor"] },
        deny: { label: ["Blocked", "Engelli"], tone: "destructive" },
      }),
      col("calls", ["Calls", "Çağrı"], "number"),
    ],
    rows: toRows(
      ["name", "summary", "access", "calls"],
      [
        ["read_file", "Reads files in the workspace", "allow", 4120],
        ["write_file", "Changes files in the workspace", "ask", 862],
        ["web_search", "Searches the web", "allow", 640],
        ["run_command", "Runs a command in a sandbox", "ask", 311],
        ["send_email", "Sends a message on your behalf", "deny", 0],
      ],
    ),
    actions: [
      set("allow", ["Allow", "İzin ver"], { access: "allow" }, (r) => r.access !== "allow"),
      set("ask", ["Ask first", "Önce sor"], { access: "ask" }, (r) => r.access !== "ask"),
      set("deny", ["Block", "Engelle"], { access: "deny" }, (r) => r.access !== "deny"),
    ],
  },
  "tool-execution-history": {
    title: ["Tool calls", "Araç çağrıları"],
    primary: "name",
    filters: ["status", "agent"],
    columns: [
      col("name", ["Call", "Çağrı"], "code"),
      col("agent", ["Agent", "Ajan"]),
      badge("status", ["Status", "Durum"], runStatus),
      col("time", ["Duration", "Süre"], "duration"),
      col("at", ["Started", "Başlangıç"], "ago"),
    ],
    rows: toRows(
      ["name", "agent", "status", "time", "at"],
      [
        ["run_command #311", "Implementer", "running", 4, minutesAgo(1)],
        ["write_file #862", "Implementer", "success", 0.2, minutesAgo(3)],
        ["web_search #640", "Researcher", "success", 1.4, minutesAgo(9)],
        ["run_command #310", "Reviewer", "error", 31, minutesAgo(48)],
        ["read_file #4120", "Reviewer", "success", 0.1, minutesAgo(52)],
      ],
    ),
  },
  "agent-execution-history": {
    title: ["Agent runs", "Ajan çalışmaları"],
    primary: "name",
    filters: ["status", "agent"],
    metrics: [
      { id: "runs", label: ["Runs this week", "Bu haftaki çalışma"], value: "128", change: 0.12 },
      { id: "ok", label: ["Success rate", "Başarı oranı"], value: "94%", change: 0.02 },
      {
        id: "time",
        label: ["Median time", "Ortanca süre"],
        value: "3.4 min",
        change: -0.08,
        upIsGood: false,
      },
      { id: "cost", label: ["Cost", "Maliyet"], value: "$18.40", change: 0.05, upIsGood: false },
    ],
    columns: [
      col("name", ["Goal", "Hedef"]),
      col("agent", ["Agent", "Ajan"]),
      badge("status", ["Status", "Durum"], runStatus),
      col("tokens", ["Tokens", "Token"], "number"),
      col("time", ["Duration", "Süre"], "duration"),
      col("at", ["Started", "Başlangıç"], "ago"),
    ],
    rows: toRows(
      ["name", "agent", "status", "tokens", "time", "at"],
      [
        ["Draft release notes", "Planner", "running", 18400, 122, minutesAgo(2)],
        ["Fix flaky recorder test", "Implementer", "success", 64200, 410, minutesAgo(64)],
        ["Compare transcription engines", "Researcher", "success", 91800, 640, minutesAgo(210)],
        ["Upgrade dependencies", "Implementer", "error", 22100, 95, minutesAgo(DAY)],
        ["Tag old notes", "Archivist", "cancelled", 3100, 18, minutesAgo(3 * DAY)],
      ],
    ),
    actions: [
      set("cancel", ["Stop", "Durdur"], { status: "cancelled" }, (r) => r.status === "running"),
      set(
        "again",
        ["Run again", "Yeniden çalıştır"],
        { status: "running", at: minutesAgo(0) },
        (r) => r.status !== "running",
      ),
    ],
  },
  "conversation-history": {
    title: ["Conversations", "Sohbetler"],
    primary: "name",
    views: ["list", "table"],
    filters: ["model"],
    columns: [
      name,
      col("model", ["Model", "Model"], "code"),
      col("messages", ["Messages", "Mesaj"], "number"),
      col("at", ["Last message", "Son mesaj"], "ago"),
    ],
    rows: toRows(
      ["name", "model", "messages", "at"],
      [
        ["Planning the release", "hosted-deep", 24, minutesAgo(8)],
        ["Turkish date formats", "local-large", 6, minutesAgo(180)],
        ["Why is the waveform flat?", "hosted-fast", 13, minutesAgo(DAY)],
        ["Naming the inspector", "local-large", 31, minutesAgo(6 * DAY)],
      ],
    ),
    actions: [
      remove(["Delete", "Sil"], ["The conversation cannot be recovered.", "Sohbet geri getirilemez."]),
    ],
  },

  "audio-dataset-manager": {
    title: ["Audio datasets", "Ses veri kümeleri"],
    primary: "name",
    filters: ["language", "state"],
    columns: [
      name,
      badge("language", ["Language", "Dil"], {
        tr: { label: ["Turkish", "Türkçe"] },
        en: { label: ["English", "İngilizce"] },
      }),
      col("clips", ["Clips", "Klip"], "number"),
      col("length", ["Length", "Uzunluk"], "duration"),
      badge("state", ["Transcripts", "Metinler"], {
        done: { label: ["Reviewed", "Gözden geçirildi"], tone: "secondary" },
        part: { label: ["In review", "Gözden geçiriliyor"] },
        none: { label: ["Missing", "Eksik"], tone: "destructive" },
      }),
    ],
    rows: toRows(
      ["name", "language", "clips", "length", "state"],
      [
        ["Interviews 2025", "tr", 1840, 41200, "done"],
        ["Reading, quiet room", "en", 920, 18800, "part"],
        ["Phone calls", "tr", 310, 9400, "none"],
      ],
    ),
    actions: [
      set(
        "review",
        ["Start review", "Gözden geçirmeyi başlat"],
        { state: "part" },
        (r) => r.state === "none",
      ),
      set("finish", ["Mark reviewed", "Gözden geçirildi say"], { state: "done" }, (r) => r.state === "part"),
    ],
    create: {
      label: ["New dataset", "Yeni veri kümesi"],
      fields: [nameField],
      row: (v) => ({ name: v.name, language: "tr", clips: 0, length: 0, state: "none" }),
    },
  },
  "audio-processing-queue": {
    title: ["Processing queue", "İşleme kuyruğu"],
    primary: "name",
    filters: ["status"],
    icon: <AudioLinesIcon />,
    columns: [
      name,
      badge("step", ["Step", "Adım"], {
        stt: { label: ["Transcribe", "Yazıya dök"] },
        noise: { label: ["Reduce noise", "Gürültü azalt"] },
        convert: { label: ["Convert", "Dönüştür"] },
      }),
      badge("status", ["Status", "Durum"], runStatus),
      col("progress", ["Progress", "İlerleme"], "percent"),
      col("length", ["Length", "Uzunluk"], "duration"),
    ],
    rows: toRows(
      ["name", "step", "status", "progress", "length"],
      [
        ["Interview 04.wav", "stt", "running", 0.62, 1840],
        ["Interview 05.wav", "stt", "queued", 0, 2210],
        ["Podcast draft.flac", "noise", "success", 1, 3120],
        ["Memo 113.m4a", "convert", "error", 0.18, 42],
      ],
    ),
    actions: [
      set(
        "cancel",
        ["Cancel", "İptal et"],
        { status: "cancelled" },
        (r) => r.status === "running" || r.status === "queued",
      ),
      set(
        "retry",
        ["Try again", "Yeniden dene"],
        { status: "queued", progress: 0 },
        (r) => r.status === "error" || r.status === "cancelled",
      ),
      {
        ...remove(
          ["Remove", "Kaldır"],
          [
            "Only the queue entry is removed. The file stays.",
            "Yalnızca kuyruktaki kayıt kaldırılır. Dosya kalır.",
          ],
        ),
        when: (r) => r.status !== "running",
      },
    ],
  },

  "test-results": {
    title: ["Test results", "Test sonuçları"],
    primary: "name",
    filters: ["result", "suite"],
    metrics: [
      { id: "pass", label: ["Passed", "Geçen"], value: "412" },
      { id: "fail", label: ["Failed", "Başarısız"], value: "1" },
      { id: "skip", label: ["Skipped", "Atlanan"], value: "3" },
      { id: "time", label: ["Duration", "Süre"], value: "38 s", change: -0.11, upIsGood: false },
    ],
    columns: [
      col("name", ["Test", "Test"]),
      col("suite", ["Suite", "Takım"], "code"),
      badge("result", ["Result", "Sonuç"], {
        pass: { label: ["Passed", "Geçti"], tone: "secondary" },
        fail: { label: ["Failed", "Başarısız"], tone: "destructive" },
        skip: { label: ["Skipped", "Atlandı"] },
      }),
      col("time", ["Duration", "Süre"], "duration"),
    ],
    rows: toRows(
      ["name", "suite", "result", "time"],
      [
        ["keeps focus after closing a tab", "workspace", "pass", 0.08],
        ["restores panel widths", "workspace", "pass", 0.05],
        ["stops the microphone on unmount", "audio", "fail", 1.2],
        ["formats Turkish dates", "locale", "pass", 0.01],
        ["opens on a physical device", "native", "skip", 0],
      ],
    ),
    detail: (r) =>
      r.result === "fail" ? (
        <pre className="bg-surface-recessed mb-3 overflow-x-auto rounded-md p-3 font-mono text-xs">
          {"Expected: 0 live tracks\nReceived: 1 live track\n  at recorder.test.tsx:42"}
        </pre>
      ) : null,
    actions: [
      set("rerun", ["Run again", "Yeniden çalıştır"], { result: "pass" }, (r) => r.result === "fail"),
    ],
  },
  "build-monitor": {
    title: ["Builds", "Derlemeler"],
    primary: "name",
    filters: ["status", "branch"],
    columns: [
      col("name", ["Build", "Derleme"], "code"),
      col("branch", ["Branch", "Dal"], "code"),
      badge("status", ["Status", "Durum"], runStatus),
      col("time", ["Duration", "Süre"], "duration"),
      col("at", ["Started", "Başlangıç"], "ago"),
    ],
    rows: toRows(
      ["name", "branch", "status", "time", "at"],
      [
        ["#1842", "main", "running", 74, minutesAgo(1)],
        ["#1841", "audio-buffer", "success", 212, minutesAgo(26)],
        ["#1840", "main", "success", 208, minutesAgo(140)],
        ["#1839", "tauri-2", "error", 61, minutesAgo(DAY)],
      ],
    ),
    actions: [
      set("cancel", ["Cancel", "İptal et"], { status: "cancelled" }, (r) => r.status === "running"),
      set(
        "again",
        ["Build again", "Yeniden derle"],
        { status: "queued", at: minutesAgo(0) },
        (r) => r.status !== "running" && r.status !== "queued",
      ),
    ],
  },
  "deployment-overview": {
    title: ["Deployments", "Dağıtımlar"],
    primary: "name",
    filters: ["env"],
    metrics: [
      { id: "up", label: ["Availability, 30 days", "Erişilebilirlik, 30 gün"], value: "99.98%" },
      { id: "freq", label: ["Deployments this week", "Bu haftaki dağıtım"], value: "11", change: 0.22 },
      { id: "fail", label: ["Rolled back", "Geri alınan"], value: "1" },
      {
        id: "lead",
        label: ["Commit to live", "İşlemeden yayına"],
        value: "42 min",
        change: -0.14,
        upIsGood: false,
      },
    ],
    columns: [
      col("name", ["Version", "Sürüm"], "code"),
      badge("env", ["Environment", "Ortam"], {
        prod: { label: ["Production", "Üretim"], tone: "secondary" },
        staging: { label: ["Staging", "Hazırlık"] },
      }),
      badge("state", ["Status", "Durum"], {
        live: { label: ["Live", "Yayında"], tone: "secondary" },
        old: { label: ["Replaced", "Yerini bıraktı"] },
        back: { label: ["Rolled back", "Geri alındı"], tone: "destructive" },
      }),
      col("by", ["By", "Kişi"]),
      col("at", ["When", "Zaman"], "ago"),
    ],
    rows: toRows(
      ["name", "env", "state", "by", "at"],
      [
        ["2.4.0-rc.1", "staging", "live", people[1].name, minutesAgo(35)],
        ["2.3.1", "prod", "live", people[0].name, minutesAgo(2 * DAY)],
        ["2.3.0", "prod", "back", people[0].name, minutesAgo(3 * DAY)],
        ["2.2.4", "prod", "old", people[5].name, minutesAgo(12 * DAY)],
      ],
    ),
    actions: [
      {
        ...set("rollback", ["Roll back", "Geri al"], { state: "back" }, (r) => r.state === "live"),
        destructive: true,
        confirm: [
          "The previous version goes live again for everyone.",
          "Önceki sürüm herkes için yeniden yayına girer.",
        ],
      },
    ],
  },
  "environment-manager": {
    title: ["Environment variables", "Ortam değişkenleri"],
    description: [
      "Secret values are never shown after saving.",
      "Gizli değerler kaydedildikten sonra gösterilmez.",
    ],
    primary: "name",
    filters: ["env"],
    columns: [
      col("name", ["Name", "Ad"], "code"),
      col("value", ["Value", "Değer"], "code"),
      badge("env", ["Environment", "Ortam"], {
        all: { label: ["All", "Tümü"] },
        prod: { label: ["Production", "Üretim"] },
        dev: { label: ["Development", "Geliştirme"] },
      }),
      col("at", ["Changed", "Değişiklik"], "ago"),
    ],
    rows: toRows(
      ["name", "value", "env", "at"],
      [
        ["API_BASE_URL", "https://api.example.com", "all", minutesAgo(9 * DAY)],
        ["LOG_LEVEL", "info", "prod", minutesAgo(20 * DAY)],
        ["SPEECH_KEY", "••••••••", "prod", minutesAgo(2 * DAY)],
        ["FEATURE_CANVAS", "true", "dev", minutesAgo(90)],
      ],
    ),
    actions: [
      remove(
        ["Delete", "Sil"],
        [
          "Apps that read this variable may stop working on the next deployment.",
          "Bu değişkeni okuyan uygulamalar sonraki dağıtımda çalışmayabilir.",
        ],
      ),
    ],
    create: {
      label: ["Add variable", "Değişken ekle"],
      fields: [
        {
          ...nameField,
          validate: (v) =>
            /^[A-Z_][A-Z0-9_]*$/.test(v)
              ? undefined
              : ["Use capital letters, digits and underscores.", "Büyük harf, rakam ve alt çizgi kullanın."],
        },
        { name: "value", type: "password", autoComplete: "off", label: ["Value", "Değer"], required: true },
      ],
      row: (v) => ({ name: v.name, value: "••••••••", env: "all", at: minutesAgo(0) }),
    },
  },

  "user-management": {
    title: ["Users", "Kullanıcılar"],
    primary: "name",
    filters: ["role", "status"],
    columns: [
      name,
      col("email", ["Email", "E-posta"]),
      badge("role", ["Role", "Rol"], {
        owner: { label: ["Owner", "Sahip"] },
        admin: { label: ["Admin", "Yönetici"] },
        editor: { label: ["Editor", "Düzenleyici"] },
        viewer: { label: ["Viewer", "İzleyici"] },
      }),
      badge("status", ["Status", "Durum"], {
        active: { label: ["Active", "Etkin"], tone: "secondary" },
        invited: { label: ["Invited", "Davet edildi"] },
        suspended: { label: ["Suspended", "Askıda"], tone: "destructive" },
      }),
      col("seen", ["Last seen", "Son görülme"], "ago"),
    ],
    rows: people.map((p, i) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      role: ["owner", "admin", "editor", "editor", "viewer"][i] ?? "editor",
      status: i === 5 ? "invited" : i === 6 ? "suspended" : "active",
      seen: i === 5 ? undefined : minutesAgo((i * i + 1) * 47),
    })),
    actions: [
      set(
        "admin",
        ["Make admin", "Yönetici yap"],
        { role: "admin" },
        (r) => r.role !== "admin" && r.role !== "owner",
      ),
      set(
        "restore",
        ["Restore access", "Erişimi geri ver"],
        { status: "active" },
        (r) => r.status === "suspended",
      ),
      {
        ...set(
          "suspend",
          ["Suspend", "Askıya al"],
          { status: "suspended" },
          (r) => r.status === "active" && r.role !== "owner",
        ),
        destructive: true,
        confirm: [
          "They are signed out at once. Their files stay.",
          "Oturumu hemen kapatılır. Dosyaları kalır.",
        ],
      },
    ],
    create: {
      label: ["Invite user", "Kullanıcı davet et"],
      fields: [nameField, { name: "email", type: "email", label: ["Email", "E-posta"], required: true }],
      row: (v) => ({ name: v.name, email: v.email, role: "viewer", status: "invited", seen: undefined }),
    },
  },
  "team-management": {
    title: ["Teams", "Ekipler"],
    primary: "name",
    secondary: "summary",
    views: ["grid", "table"],
    columns: [name, summary, col("members", ["Members", "Üye"], "number"), col("lead", ["Lead", "Lider"])],
    rows: toRows(
      ["name", "summary", "members", "lead"],
      [
        ["Audio", "Recording, playback and transcription", 6, people[1].name],
        ["Platform", "Desktop shell, updates and performance", 9, people[5].name],
        ["Design system", "Tokens, components and documentation", 4, people[4].name],
      ],
    ),
    actions: [
      remove(
        ["Delete team", "Ekibi sil"],
        [
          "Members keep their accounts but lose access given through this team.",
          "Üyeler hesaplarını korur, ancak bu ekipten gelen erişimi kaybeder.",
        ],
      ),
    ],
    create: {
      label: ["New team", "Yeni ekip"],
      fields: [nameField, { name: "summary", label: ["What does it do?", "Ne yapıyor?"] }],
      row: (v) => ({ name: v.name, summary: v.summary, members: 1, lead: people[0].name }),
    },
  },
  "access-management": {
    title: ["Access requests", "Erişim istekleri"],
    primary: "name",
    filters: ["state"],
    columns: [
      col("name", ["Person", "Kişi"]),
      col("resource", ["Resource", "Kaynak"]),
      col("reason", ["Reason", "Gerekçe"]),
      badge("state", ["Status", "Durum"], {
        open: { label: ["Waiting", "Bekliyor"] },
        yes: { label: ["Approved", "Onaylandı"], tone: "secondary" },
        no: { label: ["Declined", "Reddedildi"], tone: "destructive" },
      }),
      col("at", ["Requested", "İstek"], "ago"),
    ],
    rows: toRows(
      ["name", "resource", "reason", "state", "at"],
      [
        [people[2].name, "Interviews 2025", "Preparing the training set", "open", minutesAgo(25)],
        [people[3].name, "Billing", "Quarterly report", "open", minutesAgo(400)],
        [people[7].name, "Production logs", "Incident review", "yes", minutesAgo(2 * DAY)],
      ],
    ),
    actions: [
      set("yes", ["Approve", "Onayla"], { state: "yes" }, (r) => r.state === "open"),
      set("no", ["Decline", "Reddet"], { state: "no" }, (r) => r.state === "open"),
      {
        ...set("revoke", ["Revoke", "Geri al"], { state: "no" }, (r) => r.state === "yes"),
        destructive: true,
        confirm: ["Access ends immediately.", "Erişim hemen sona erer."],
      },
    ],
  },

  "backup-manager": {
    title: ["Backups", "Yedekler"],
    primary: "name",
    filters: ["place"],
    columns: [
      col("name", ["Backup", "Yedek"]),
      badge("place", ["Stored in", "Konum"], {
        local: { label: ["This device", "Bu cihaz"] },
        drive: { label: ["External drive", "Harici sürücü"] },
      }),
      col("size", ["Size", "Boyut"], "bytes"),
      col("files", ["Files", "Dosya"], "number"),
      col("at", ["Created", "Oluşturulma"], "ago"),
    ],
    rows: toRows(
      ["name", "place", "size", "files", "at"],
      [
        ["Daily, Thursday", "local", 3_100_000_000, 1204, minutesAgo(60)],
        ["Daily, Wednesday", "local", 3_090_000_000, 1198, minutesAgo(DAY + 60)],
        ["Before update 2.3", "drive", 2_800_000_000, 1102, minutesAgo(30 * DAY)],
      ],
    ),
    actions: [
      {
        id: "restore",
        label: ["Restore to a new folder", "Yeni klasöre geri yükle"],
        run: (r) => ({ ...r }),
        confirm: ["Current files are not replaced.", "Mevcut dosyalar değiştirilmez."],
      },
      remove(["Delete", "Sil"], ["This backup cannot be recovered.", "Bu yedek geri getirilemez."]),
    ],
    create: {
      label: ["Back up now", "Şimdi yedekle"],
      fields: [nameField],
      row: (v) => ({ name: v.name, place: "local", size: 3_100_000_000, files: 1204, at: minutesAgo(0) }),
    },
  },

  "component-catalog": {
    title: ["Components", "Bileşenler"],
    primary: "name",
    secondary: "summary",
    icon: <BlocksIcon />,
    views: ["grid", "table"],
    filters: ["platform"],
    columns: [
      name,
      summary,
      badge("platform", ["Platform", "Platform"], {
        web: { label: ["Web", "Web"] },
        desktop: { label: ["Desktop", "Masaüstü"] },
        mobile: { label: ["Mobile", "Mobil"] },
      }),
      col("size", ["Source", "Kaynak"], "bytes"),
    ],
    rows: toRows(
      ["name", "summary", "platform", "size"],
      [
        ["Workspace Tabs", "Reorderable, closable document tabs", "desktop", 5400],
        ["Tree View", "Keyboard-friendly tree with rename and search", "desktop", 9100],
        ["Prompt Composer", "Input with attachments, tools and stop", "web", 4200],
        ["Bottom Sheet", "Draggable sheet with snap points", "mobile", 3900],
      ],
    ),
    actions: [
      {
        id: "copy",
        label: ["Copy install command", "Yükleme komutunu kopyala"],
        run: (r) => {
          void navigator.clipboard
            ?.writeText(`npx kaiwen info ${String(r.name).toLowerCase().replaceAll(" ", "-")}`)
            .catch(() => {})
          return undefined
        },
      },
    ],
  },
  "extension-catalog": {
    title: ["Extensions", "Eklentiler"],
    primary: "name",
    secondary: "summary",
    icon: <PuzzleIcon />,
    views: ["grid", "list", "table"],
    filters: ["category", "state"],
    columns: extensionColumns,
    rows: toRows(extensionKeys, extensions),
    actions: [install, uninstall],
  },
  "marketplace-search": {
    title: ["Search the marketplace", "Pazar yerinde ara"],
    description: ["Combine words with filters.", "Kelimeleri filtrelerle birleştirin."],
    primary: "name",
    secondary: "summary",
    icon: <PuzzleIcon />,
    views: ["list", "grid"],
    filters: ["category", "state", "author"],
    columns: [...extensionColumns, col("author", ["Author", "Geliştirici"])],
    rows: toRows(extensionKeys, extensions),
    actions: [install, uninstall],
  },
  "installed-extensions": {
    title: ["Installed extensions", "Yüklü eklentiler"],
    primary: "name",
    secondary: "summary",
    icon: <PuzzleIcon />,
    views: ["list", "table"],
    columns: [
      name,
      summary,
      category,
      col("version", ["Version", "Sürüm"], "code"),
      badge("status", ["Status", "Durum"], onOff),
    ],
    rows: toRows(
      extensionKeys,
      extensions.filter((e) => e[6] === "installed"),
    ).map((r) => ({ ...r, status: "on" })),
    actions: [...toggles, remove(["Uninstall", "Kaldır"], ["Its settings are kept.", "Ayarları saklanır."])],
  },
  "extension-updates": {
    title: ["Extension updates", "Eklenti güncellemeleri"],
    primary: "name",
    icon: <PuzzleIcon />,
    columns: [
      name,
      col("version", ["Installed", "Yüklü"], "code"),
      col("latest", ["Available", "Yeni"], "code"),
      badge("due", ["Status", "Durum"], {
        yes: { label: ["Update available", "Güncelleme var"] },
        no: { label: ["Up to date", "Güncel"], tone: "secondary" },
      }),
    ],
    rows: toRows(
      extensionKeys,
      extensions.filter((e) => e[6] === "installed"),
    ).map((r) => ({ ...r, due: r.version === r.latest ? "no" : "yes" })),
    filters: ["due"],
    actions: [
      {
        id: "update",
        label: ["Update", "Güncelle"],
        when: (r) => r.due === "yes",
        run: (r) => ({ ...r, version: r.latest, due: "no" }),
      },
    ],
  },
  "theme-marketplace": {
    title: ["Themes", "Temalar"],
    primary: "name",
    secondary: "author",
    icon: <PaletteIcon />,
    views: ["grid", "list"],
    filters: ["mode"],
    columns: [
      name,
      col("author", ["Author", "Geliştirici"]),
      badge("mode", ["Mode", "Mod"], {
        light: { label: ["Light", "Açık"] },
        dark: { label: ["Dark", "Koyu"] },
        both: { label: ["Light and dark", "Açık ve koyu"] },
      }),
      col("rating", ["Rating", "Puan"], "number"),
      extensionState,
    ],
    rows: toRows(
      ["name", "author", "mode", "rating", "state"],
      [
        ["Kaiwen Default", "Kaiwen", "both", 4.9, "installed"],
        ["Paper", "Field Tools", "light", 4.6, "available"],
        ["Deep Slate", "Northwind", "dark", 4.7, "available"],
        ["High Contrast", "Kaiwen", "both", 4.8, "available"],
      ],
    ),
    actions: [install, uninstall],
  },
} satisfies Record<string, CollectionSpec>
export type CollectionId = keyof typeof collections
export const pages = Object.fromEntries(
  Object.entries(collections).map(([id, spec]) => [
    id,
    () => <CollectionPage spec={spec as CollectionSpec} />,
  ]),
)
