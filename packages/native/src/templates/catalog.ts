export const mobileTemplates = [
  {
    id: "mobile-home",
    title: ["Mobile Home", "Mobil Ana sayfa"],
    description: ["Recent items, tabs and a create menu.", "Son öğeler, sekmeler ve oluşturma menüsü."],
    file: "home.tsx",
  },
  {
    id: "mobile-dashboard",
    title: ["Mobile Dashboard", "Mobil Gösterge paneli"],
    description: [
      "Key figures and a chart for a chosen range.",
      "Seçilen aralık için temel sayılar ve grafik.",
    ],
    file: "home.tsx",
  },
  {
    id: "mobile-login",
    title: ["Mobile Login", "Mobil Giriş"],
    description: ["Email and password with inline validation.", "Satır içi doğrulamalı e-posta ve parola."],
    file: "account.tsx",
  },
  {
    id: "mobile-register",
    title: ["Mobile Register", "Mobil Kayıt"],
    description: ["New account with accepted terms.", "Koşul onaylı yeni hesap."],
    file: "account.tsx",
  },
  {
    id: "mobile-onboarding",
    title: ["Mobile Onboarding", "Mobil Tanışma"],
    description: ["Three short steps with progress and skip.", "İlerleme ve atlama içeren üç kısa adım."],
    file: "account.tsx",
  },
  {
    id: "mobile-profile",
    title: ["Mobile Profile", "Mobil Profil"],
    description: ["Name, photo and sign-out.", "Ad, fotoğraf ve çıkış."],
    file: "account.tsx",
  },
  {
    id: "mobile-settings",
    title: ["Mobile Settings", "Mobil Ayarlar"],
    description: ["Theme, language, notifications and privacy.", "Tema, dil, bildirim ve gizlilik."],
    file: "account.tsx",
  },
  {
    id: "mobile-search",
    title: ["Mobile Search", "Mobil Arama"],
    description: ["Instant search over notes and chats.", "Not ve sohbetlerde anında arama."],
    file: "home.tsx",
  },
  {
    id: "mobile-notifications",
    title: ["Mobile Notifications", "Mobil Bildirimler"],
    description: [
      "Unread state, swipe to delete and undo.",
      "Okunmamış durumu, kaydırarak silme ve geri alma.",
    ],
    file: "home.tsx",
  },
  {
    id: "mobile-chat",
    title: ["Mobile Chat", "Mobil Sohbet"],
    description: [
      "Streaming answers with stop, voice and attachments.",
      "Durdurma, ses ve ek destekli akan yanıtlar.",
    ],
    file: "chat.tsx",
  },
  {
    id: "mobile-voice-chat",
    title: ["Mobile Voice Chat", "Mobil Sesli Sohbet"],
    description: ["Turn-based voice conversation.", "Sırayla ilerleyen sesli konuşma."],
    file: "chat.tsx",
  },
  {
    id: "mobile-recorder",
    title: ["Mobile Recorder", "Mobil Ses Kaydedici"],
    description: ["Record, pause and manage recordings.", "Kaydetme, duraklatma ve kayıtları yönetme."],
    file: "audio.tsx",
  },
  {
    id: "mobile-audio-player",
    title: ["Mobile Audio Player", "Mobil Ses Oynatıcı"],
    description: ["Playback with skip and speed.", "Atlama ve hız ayarlı oynatma."],
    file: "audio.tsx",
  },
  {
    id: "mobile-transcription",
    title: ["Mobile Transcription", "Mobil Döküm"],
    description: ["Transcript that follows playback.", "Oynatmayı izleyen döküm."],
    file: "audio.tsx",
  },
  {
    id: "mobile-agent-monitor",
    title: ["Mobile Agent Monitor", "Mobil Ajan İzleme"],
    description: ["Agent status with approvals.", "Onaylarla birlikte ajan durumu."],
    file: "chat.tsx",
  },
  {
    id: "mobile-task-manager",
    title: ["Mobile Task Manager", "Mobil Görev Yöneticisi"],
    description: ["Add, complete, delete and restore tasks.", "Görev ekleme, bitirme, silme ve geri alma."],
    file: "productivity.tsx",
  },
  {
    id: "mobile-notes",
    title: ["Mobile Notes", "Mobil Notlar"],
    description: ["List and editor, side by side on tablets.", "Liste ve düzenleyici, tablette yan yana."],
    file: "productivity.tsx",
  },
  {
    id: "mobile-file-browser",
    title: ["Mobile File Browser", "Mobil Dosya Tarayıcı"],
    description: ["Folders with stack navigation and import.", "Yığın gezinmeli klasörler ve içe aktarma."],
    file: "productivity.tsx",
  },
  {
    id: "mobile-calendar",
    title: ["Mobile Calendar", "Mobil Takvim"],
    description: ["Month grid with the events of a day.", "Günün etkinlikleriyle ay görünümü."],
    file: "productivity.tsx",
  },
  {
    id: "mobile-activity-feed",
    title: ["Mobile Activity Feed", "Mobil Etkinlik Akışı"],
    description: ["Recent changes with pull to refresh.", "Çekerek yenilemeli son değişiklikler."],
    file: "home.tsx",
  },
  {
    id: "mobile-offline",
    title: ["Mobile Offline Screen", "Mobil Çevrimdışı Ekranı"],
    description: ["Pending changes and a retry.", "Bekleyen değişiklikler ve yeniden deneme."],
    file: "home.tsx",
  },
] as const satisfies readonly {
  id: string
  title: readonly [string, string]
  description: readonly [string, string]
  file: string
}[]
export type MobileTemplateId = (typeof mobileTemplates)[number]["id"]
