import type { StarterPlatform, StarterSpec } from "./types.ts"

const desktop: StarterPlatform[] = ["web", "tauri", "electron"]
/** Presets for `kaiwen create`. `pages` are template ids shown in the navigation next to Home and Settings. */
export const starters: StarterSpec[] = [
  {
    id: "minimal",
    title: ["Minimal", "Sade"],
    description: ["Shell, one page and settings.", "İskelet, bir sayfa ve ayarlar."],
    platforms: ["web", "tauri", "electron", "expo"],
    pages: [],
    mobilePages: [],
  },
  {
    id: "workspace",
    title: ["Productivity workspace", "Üretkenlik çalışma alanı"],
    description: ["Notes, tasks, calendar and files.", "Notlar, görevler, takvim ve dosyalar."],
    platforms: desktop,
    pages: ["notes-workspace", "task-manager", "calendar", "file-manager"],
  },
  {
    id: "editor",
    title: ["Desktop editor", "Masaüstü düzenleyici"],
    description: [
      "Document and Markdown editing with version review.",
      "Sürüm incelemeli belge ve Markdown düzenleme.",
    ],
    platforms: desktop,
    pages: ["document-editor", "markdown-editor", "diff-review"],
  },
  {
    id: "ai-chat",
    title: ["AI chat", "Yapay zekâ sohbeti"],
    description: ["Chat, history, models and providers.", "Sohbet, geçmiş, modeller ve sağlayıcılar."],
    platforms: ["web", "tauri", "electron", "expo"],
    pages: ["ai-chat", "conversation-history", "model-manager", "ai-provider-settings"],
    mobilePages: ["mobile-chat", "mobile-voice-chat"],
  },
  {
    id: "agents",
    title: ["Multi-agent workspace", "Çoklu ajan çalışma alanı"],
    description: [
      "Run, watch and approve several agents.",
      "Birden çok ajanı çalıştırın, izleyin ve onaylayın.",
    ],
    platforms: desktop,
    pages: ["multi-agent-workspace", "agent-monitor", "agent-approval-center", "tool-execution-history"],
  },
  {
    id: "audio",
    title: ["Audio", "Ses"],
    description: ["Recording, playback and transcription.", "Kayıt, oynatma ve yazıya dökme."],
    platforms: ["web", "tauri", "electron", "expo"],
    pages: ["voice-recorder", "audio-player", "transcription-studio", "audio-device-configuration"],
    mobilePages: ["mobile-recorder", "mobile-audio-player", "mobile-transcription"],
  },
  {
    id: "developer",
    title: ["Developer tools", "Geliştirici araçları"],
    description: ["Code, logs, API client and builds.", "Kod, günlükler, API istemcisi ve derlemeler."],
    platforms: desktop,
    pages: ["code-editor", "api-client", "log-viewer", "build-monitor"],
  },
  {
    id: "admin",
    title: ["Administration", "Yönetim"],
    description: ["Dashboard, users, roles and audit log.", "Pano, kullanıcılar, roller ve denetim günlüğü."],
    platforms: desktop,
    pages: ["admin-dashboard", "user-management", "roles-and-permissions", "audit-logs"],
  },
  {
    id: "mobile-productivity",
    title: ["Mobile productivity", "Mobil üretkenlik"],
    description: ["Tasks, notes and calendar on a phone.", "Telefonda görevler, notlar ve takvim."],
    platforms: ["expo"],
    pages: [],
    mobilePages: ["mobile-task-manager", "mobile-notes", "mobile-calendar"],
  },
]
