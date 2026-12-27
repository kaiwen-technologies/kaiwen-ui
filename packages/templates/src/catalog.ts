import type * as React from "react"
import type { L } from "./text.ts"

export type TemplateFamily =
  | "auth"
  | "onboarding"
  | "settings"
  | "collections"
  | "planner"
  | "workspace"
  | "ai"
  | "audio"
  | "developer"
  | "admin"
  | "system"
  | "marketplace"
  | "site"
export type TemplateCategory =
  | "authentication"
  | "onboarding"
  | "settings"
  | "productivity"
  | "ai"
  | "audio"
  | "developer"
  | "administration"
  | "system"
  | "marketplace"
  | "website"
export interface TemplateEntry {
  id: string
  title: L
  description: L
  category: TemplateCategory
  /** Source file under `src/pages`. */
  family: TemplateFamily
  /** Import only the page family that is opened. */
  load: () => Promise<{ default: React.ComponentType }>
}
type Pages = { pages: Record<string, React.ComponentType> }
const families: Record<TemplateFamily, () => Promise<Pages>> = {
  auth: () => import("./pages/auth.tsx"),
  onboarding: () => import("./pages/onboarding.tsx"),
  settings: () => import("./pages/settings.tsx"),
  collections: () => import("./pages/collections.tsx"),
  planner: () => import("./pages/planner.tsx"),
  workspace: () => import("./pages/workspace.tsx"),
  ai: () => import("./pages/ai.tsx"),
  audio: () => import("./pages/audio.tsx"),
  developer: () => import("./pages/developer.tsx"),
  admin: () => import("./pages/admin.tsx"),
  system: () => import("./pages/system.tsx"),
  marketplace: () => import("./pages/marketplace.tsx"),
  site: () => import("./pages/site.tsx"),
}
export const categoryLabels: Record<TemplateCategory, L> = {
  authentication: ["Authentication", "Kimlik doğrulama"],
  onboarding: ["Onboarding", "İlk kurulum"],
  settings: ["Settings", "Ayarlar"],
  productivity: ["Productivity", "Üretkenlik"],
  ai: ["AI and agents", "Yapay zekâ ve ajanlar"],
  audio: ["Audio and speech", "Ses ve konuşma"],
  developer: ["Developer", "Geliştirici"],
  administration: ["Administration", "Yönetim"],
  system: ["System", "Sistem"],
  marketplace: ["Marketplace", "Pazar yeri"],
  website: ["Docs and website", "Belgeler ve site"],
}

/** id | family | English title | Turkish title | English description | Turkish description */
const table: Record<TemplateCategory, string> = {
  authentication: `
sign-in|auth|Sign In|Giriş|Email and password, with links to recovery and sign-up.|E-posta ve parola; kurtarma ve kayıt bağlantılarıyla.
sign-up|auth|Sign Up|Kayıt|Account creation with terms, in a split layout.|Koşul onaylı hesap oluşturma, bölünmüş düzende.
social-sign-in|auth|Social Sign-In|Sosyal Giriş|Buttons for existing accounts.|Mevcut hesaplarla giriş düğmeleri.
passwordless-sign-in|auth|Passwordless Sign-In|Parolasız Giriş|Requests a one-time code by email.|E-postayla tek kullanımlık kod ister.
magic-link|auth|Magic Link|Sihirli Bağlantı|Sends a sign-in link, with a resend timer.|Giriş bağlantısı gönderir; yeniden gönderme sayacı vardır.
forgot-password|auth|Forgot Password|Parolamı Unuttum|Requests a reset link without revealing whether an account exists.|Hesabın var olup olmadığını açığa vurmadan sıfırlama bağlantısı ister.
reset-password|auth|Reset Password|Parola Sıfırlama|New password with confirmation.|Onaylı yeni parola.
email-verification|auth|Email Verification|E-posta Doğrulama|Six-digit code with resend.|Yeniden gönderilebilen altı haneli kod.
phone-verification|auth|Phone Verification|Telefon Doğrulama|Validates a number and sends a text code.|Numarayı denetler ve SMS kodu gönderir.
otp-verification|auth|OTP Verification|Tek Kullanımlık Kod|One-time code entry with error recovery.|Hatadan dönüşlü tek kullanımlık kod girişi.
two-factor-setup|auth|Two-Factor Setup|İki Adımlı Giriş Kurulumu|Secret key and first code from an authenticator app.|Gizli anahtar ve doğrulama uygulamasından ilk kod.
two-factor-challenge|auth|Two-Factor Challenge|İki Adımlı Giriş|Second step with a recovery code option.|Kurtarma kodu seçenekli ikinci adım.
recovery-codes|auth|Recovery Codes|Kurtarma Kodları|Shows, copies and downloads single-use codes.|Tek kullanımlık kodları gösterir, kopyalar, indirir.
passkey-sign-in|auth|Passkey Sign-In|Geçiş Anahtarıyla Giriş|Device credential with a password fallback.|Parola seçeneği de olan aygıt kimliği.
passkey-setup|auth|Passkey Setup|Geçiş Anahtarı Kurulumu|Explains and creates a passkey.|Geçiş anahtarını açıklar ve oluşturur.
lock-screen|auth|Lock Screen|Kilit Ekranı|Compact unlock window for the current user.|Geçerli kullanıcı için kompakt kilit penceresi.
session-expired|auth|Session Expired|Oturum Sona Erdi|Signs back in without losing work.|Çalışma kaybolmadan yeniden giriş.
account-switcher|auth|Account Switcher|Hesap Seçici|Chooses between signed-in accounts.|Oturum açık hesaplar arasında seçim.
invitation-acceptance|auth|Invitation Acceptance|Davet Kabulü|Creates an account from an invitation.|Davetle hesap oluşturur.
organization-invitation|auth|Organization Invitation|Kuruluş Daveti|Join or decline an organization.|Kuruluşa katılma ya da reddetme.
access-denied|auth|Access Denied|Erişim Reddedildi|Requests access with a message to the owner.|Sahibine mesajla erişim ister.
account-recovery|auth|Account Recovery|Hesap Kurtarma|Confirms identity with a recovery code.|Kurtarma koduyla kimliği doğrular.`,
  onboarding: `
welcome|onboarding|Welcome Screen|Karşılama|One sentence about the product and a way in.|Ürüne dair tek cümle ve başlangıç.
first-run-wizard|onboarding|First-Run Wizard|İlk Çalıştırma Sihirbazı|Seven steps with progress, back and skip.|İlerleme, geri ve atla destekli yedi adım.
getting-started|onboarding|Getting Started|Başlarken|A checklist that can be done in any order.|İstenen sırayla yapılan kontrol listesi.
profile-setup|onboarding|Profile Setup|Profil Kurulumu|Name and role.|Ad ve görev.
organization-setup|onboarding|Organization Setup|Kuruluş Kurulumu|Organization name and size.|Kuruluş adı ve büyüklüğü.
workspace-setup|onboarding|Workspace Setup|Çalışma Alanı Kurulumu|Folder name and location, with name rules.|Klasör adı ve konumu; ad kurallarıyla.
permission-setup|onboarding|Permission Setup|İzin Kurulumu|Explains each permission before the system asks.|Sistem sormadan önce her izni açıklar.
theme-selection|onboarding|Theme Selection|Tema Seçimi|Light, dark or system, applied at once.|Açık, koyu ya da sistem; hemen uygulanır.
language-selection|onboarding|Language Selection|Dil Seçimi|Languages listed in their own names.|Kendi adlarıyla listelenen diller.
device-setup|onboarding|Device Setup|Aygıt Kurulumu|Microphone and speaker selection.|Mikrofon ve hoparlör seçimi.
import-data|onboarding|Import Data|Veri Aktarma|File drop with a review list.|Gözden geçirme listeli dosya bırakma.
setup-complete|onboarding|Setup Complete|Kurulum Tamam|Confirms the setup and gives one tip.|Kurulumu onaylar ve bir ipucu verir.`,
  settings: `
settings-general|settings|General Settings|Genel Ayarlar|Startup, tray and spelling.|Başlangıç, bildirim alanı ve yazım.
settings-appearance|settings|Appearance Settings|Görünüm Ayarları|Mode, density, text size and editor options.|Mod, yoğunluk, yazı boyutu ve düzenleyici seçenekleri.
settings-language|settings|Language Settings|Dil Ayarları|Language, direction and week start.|Dil, yön ve haftanın ilk günü.
settings-shortcuts|settings|Keyboard Shortcuts|Klavye Kısayolları|Search and record shortcuts, with conflict checks.|Çakışma denetimli kısayol arama ve kaydetme.
settings-notifications|settings|Notification Settings|Bildirim Ayarları|Topics by channel and quiet hours.|Kanala göre konular ve sessiz saatler.
settings-privacy|settings|Privacy Settings|Gizlilik Ayarları|Permissions and crash reports.|İzinler ve çökme raporları.
settings-accessibility|settings|Accessibility Settings|Erişilebilirlik Ayarları|Announcements, captions and focus outline.|Duyurular, altyazılar ve odak çerçevesi.
settings-audio-devices|settings|Audio Device Settings|Ses Aygıtı Ayarları|Devices, noise reduction and input level.|Aygıtlar, gürültü azaltma ve giriş düzeyi.
settings-ai-providers|settings|AI Provider Settings|Yapay Zekâ Sağlayıcıları|Connect and remove providers with masked keys.|Maskelenmiş anahtarlarla sağlayıcı ekleme ve kaldırma.
settings-ai-models|settings|AI Model Settings|Yapay Zekâ Modelleri|Default models and generation options.|Varsayılan modeller ve üretim seçenekleri.
settings-agents|settings|Agent Settings|Ajan Ayarları|Approval rules, parallel runs and time limits.|Onay kuralları, eşzamanlılık ve süre sınırları.
settings-network|settings|Network Settings|Ağ Ayarları|Offline mode and a connection test.|Çevrimdışı mod ve bağlantı sınaması.
settings-proxy|settings|Proxy Settings|Vekil Sunucu Ayarları|System, manual or no proxy.|Sistem, elle ya da vekil sunucusuz.
settings-storage|settings|Storage Settings|Depolama Ayarları|Folder, usage and trash.|Klasör, kullanım ve çöp kutusu.
settings-cache|settings|Cache Settings|Önbellek Ayarları|Size limit and clearing by kind.|Boyut sınırı ve türe göre temizleme.
settings-backup|settings|Backup Settings|Yedekleme Ayarları|Schedule and immediate backup.|Zamanlama ve anında yedekleme.
settings-restore|settings|Restore Settings|Geri Yükleme Ayarları|Restores to a separate folder.|Ayrı bir klasöre geri yükler.
settings-security|settings|Security Settings|Güvenlik Ayarları|Password, two-step sign-in and auto-lock.|Parola, iki adımlı giriş ve otomatik kilit.
settings-account|settings|Account Settings|Hesap Ayarları|Plan, data export and account deletion.|Plan, veri dışa aktarma ve hesap silme.
settings-profile|settings|Profile Settings|Profil Ayarları|Name, email and bio.|Ad, e-posta ve tanıtım.
settings-extensions|settings|Extension Settings|Eklenti Ayarları|Installed extensions and restricted mode.|Yüklü eklentiler ve kısıtlı mod.
settings-developer|settings|Developer Settings|Geliştirici Ayarları|Inspector, semantic tree and local API port.|Denetleyici, semantik ağaç ve yerel API bağlantı noktası.
settings-experimental|settings|Experimental Settings|Deneysel Ayarlar|Features that may change.|Değişebilecek özellikler.
settings-updates|settings|Update Settings|Güncelleme Ayarları|Channel and update download.|Kanal ve güncelleme indirme.
settings-about|settings|About|Hakkında|Version details and update check.|Sürüm ayrıntıları ve güncelleme denetimi.
settings-license|settings|License|Lisans|Licenses of included software.|İçerilen yazılımların lisansları.
settings-sessions|settings|Session Settings|Oturum Ayarları|Signed-in devices with remote sign-out.|Uzaktan kapatılabilen oturum açık aygıtlar.
settings-advanced|settings|Advanced Settings|Gelişmiş Ayarlar|Hardware acceleration, logs and reset.|Donanım hızlandırma, günlükler ve sıfırlama.`,
  productivity: `
personal-dashboard|planner|Personal Dashboard|Kişisel Pano|Tasks, writing progress and recent activity.|Görevler, yazı ilerlemesi ve son etkinlik.
notes-workspace|workspace|Notes Workspace|Not Çalışma Alanı|Searchable note list beside a quiet editor.|Sakin düzenleyicinin yanında aranabilir not listesi.
journal|workspace|Journal|Günlük|One entry per day, with optional prompts.|Günde bir kayıt, isteğe bağlı sorularla.
markdown-editor|workspace|Markdown Editor|Markdown Düzenleyici|Write, split and read views with outline.|Anahatlı yazma, bölme ve okuma görünümleri.
document-editor|workspace|Document Editor|Belge Düzenleyici|Block editing with paragraph styles.|Paragraf biçimleriyle blok düzenleme.
task-manager|planner|Task Manager|Görev Yöneticisi|Tasks grouped by due date.|Bitiş tarihine göre gruplanmış görevler.
checklist|planner|Checklist|Kontrol Listesi|Progress over a shared list.|Ortak listede ilerleme.
kanban-board|planner|Kanban Board|Kanban Panosu|Cards move by drag, buttons or Alt+arrows.|Sürükleme, düğme ya da Alt+ok ile taşınan kartlar.
calendar|planner|Calendar|Takvim|Month grid with keyboard navigation and day agenda.|Klavyeyle gezilen ay ızgarası ve günlük ajanda.
habit-tracker|planner|Habit Tracker|Alışkanlık Takibi|Seven-day grid with streaks.|Seri sayılı yedi günlük ızgara.
goal-tracker|planner|Goal Tracker|Hedef Takibi|Goals broken into checkable steps.|İşaretlenebilir adımlara bölünmüş hedefler.
file-manager|collections|File Manager|Dosya Yöneticisi|Table, list and grid with file actions.|Dosya eylemleriyle tablo, liste ve ızgara.
universal-search|workspace|Universal Search|Genel Arama|Searches notes, audio, agents and settings together.|Not, ses, ajan ve ayarları birlikte arar.
quick-capture|workspace|Quick Capture|Hızlı Not|Small window that saves with one shortcut.|Tek kısayolla kaydeden küçük pencere.
bookmark-manager|collections|Bookmark Manager|Yer İmi Yöneticisi|Saved links with folders.|Klasörlü kayıtlı bağlantılar.
knowledge-workspace|workspace|Knowledge Workspace|Bilgi Çalışma Alanı|File tree, tabs, outline, backlinks and command palette.|Dosya ağacı, sekmeler, anahat, geri bağlantılar ve komut paleti.`,
  ai: `
ai-chat|ai|AI Chat|Yapay Zekâ Sohbeti|Streaming chat with history and model choice.|Geçmişli, model seçimli akışlı sohbet.
voice-chat|ai|Voice Chat|Sesli Sohbet|Turn-based voice conversation over speech adapters.|Konuşma bağdaştırıcılarıyla sıralı sesli sohbet.
agent-dashboard|ai|Agent Dashboard|Ajan Panosu|Running agents and pending decisions.|Çalışan ajanlar ve bekleyen kararlar.
agent-manager|collections|Agent Manager|Ajan Yöneticisi|Create, enable and delete agents.|Ajan oluşturma, etkinleştirme ve silme.
agent-builder|ai|Agent Builder|Ajan Oluşturucu|Instructions, tools and model beside a test chat.|Deneme sohbetinin yanında yönerge, araç ve model.
agent-monitor|ai|Agent Monitor|Ajan İzleme|Timeline, tool calls and context of one agent.|Bir ajanın zaman çizgisi, araç çağrıları ve bağlamı.
multi-agent-workspace|ai|Multi-Agent Workspace|Çok Ajanlı Çalışma Alanı|Two conversations side by side.|Yan yana iki sohbet.
agent-execution-history|collections|Agent Execution History|Ajan Çalışma Geçmişi|Past runs with cost and duration.|Maliyet ve süreyle geçmiş çalışmalar.
agent-approval-center|ai|Agent Approval Center|Ajan Onay Merkezi|Queue of actions waiting for a decision.|Karar bekleyen eylemler kuyruğu.
model-manager|collections|Model Manager|Model Yöneticisi|Download, load and remove local models.|Yerel modelleri indirme, yükleme ve kaldırma.
model-playground|ai|Model Playground|Model Deneme Alanı|Chat with adjustable model settings.|Ayarlanabilir model seçenekleriyle sohbet.
prompt-studio|ai|Prompt Studio|İstem Stüdyosu|Variables, results and versions.|Değişkenler, sonuçlar ve sürümler.
prompt-library|collections|Prompt Library|İstem Kitaplığı|Shared prompts with tags.|Etiketli ortak istemler.
tool-manager|collections|Tool Manager|Araç Yöneticisi|Allows, asks for or blocks each tool.|Her araca izin verir, sorar ya da engeller.
tool-execution-history|collections|Tool Execution History|Araç Çalışma Geçmişi|Every tool call with result and duration.|Sonuç ve süreyle her araç çağrısı.
conversation-history|collections|Conversation History|Sohbet Geçmişi|Earlier conversations, searchable.|Aranabilir önceki sohbetler.
context-inspector|ai|Context Inspector|Bağlam Denetleyici|What fills the context window, with removal.|Bağlam penceresini dolduranlar; çıkarılabilir.
usage-analytics|ai|Usage Analytics|Kullanım Analizi|Tokens and cost over time and by model.|Zamana ve modele göre token ve maliyet.
ai-provider-settings|settings:settings-ai-providers|AI Provider Settings|Sağlayıcı Ayarları|Provider page of the shared settings architecture.|Ortak ayar yapısının sağlayıcı sayfası.
artifact-workspace|ai|Artifact Workspace|Üretilenler Alanı|Chat beside the files it produced.|Sohbetin yanında ürettiği dosyalar.`,
  audio: `
audio-studio|audio|Audio Studio|Ses Stüdyosu|Multi-track view with mute, solo and gain.|Sustur, tek dinle ve kazançlı çok kanallı görünüm.
audio-player|audio|Audio Player|Ses Oynatıcı|Waveform playback with speed and queue.|Hız ve sıralı dalga biçimi oynatma.
voice-recorder|audio|Voice Recorder|Ses Kaydedici|Records after an explicit press, then plays back.|Yalnızca basınca kaydeder, sonra dinletir.
audio-editor|audio|Audio Editor|Ses Düzenleyici|Non-destructive cuts with undo.|Geri alınabilir, zararsız kesme.
transcription-studio|audio|Transcription Studio|Yazıya Dökme Stüdyosu|Correct text against audio, export SRT or TXT.|Metni sesle düzeltme, SRT ya da TXT çıktısı.
speech-to-text-studio|audio|Speech-to-Text Studio|Konuşmadan Metne|Live partial and confirmed text.|Canlı geçici ve kesinleşmiş metin.
text-to-speech-studio|audio|Text-to-Speech Studio|Metinden Konuşmaya|Text, voice choice and preview.|Metin, ses seçimi ve dinleme.
voice-library|audio|Voice Library|Ses Kitaplığı|Voices with inline previews.|Yerinde dinlenebilen sesler.
voice-agent|audio|Voice Agent|Sesli Ajan|Call screen with captions.|Altyazılı arama ekranı.
audio-dataset-manager|collections|Audio Dataset Manager|Ses Veri Kümesi Yöneticisi|Datasets with transcript review state.|Metin inceleme durumuyla veri kümeleri.
audio-device-configuration|audio|Audio Device Configuration|Ses Aygıtı Yapılandırma|Choose devices and test them.|Aygıt seçme ve sınama.
live-caption-workspace|audio|Live Caption Workspace|Canlı Altyazı Alanı|Large captions with adjustable size.|Boyutu ayarlanabilen büyük altyazılar.
audio-processing-queue|collections|Audio Processing Queue|Ses İşleme Kuyruğu|Jobs with progress, cancel and retry.|İlerleme, iptal ve yeniden deneme.
audio-file-browser|audio|Audio File Browser|Ses Dosyası Gezgini|File list beside player and transcript.|Oynatıcı ve metnin yanında dosya listesi.`,
  developer: `
developer-workspace|developer|Developer Workspace|Geliştirici Çalışma Alanı|Files, tabs, editor and terminal.|Dosyalar, sekmeler, düzenleyici ve terminal.
code-editor|developer|Code Editor|Kod Düzenleyici|Editing without the bottom panel.|Alt panelsiz düzenleme.
terminal-workspace|developer|Terminal Workspace|Terminal Alanı|Tabbed terminals with history.|Geçmişli, sekmeli terminaller.
api-client|developer|API Client|API İstemcisi|Builds a request and shows the response.|İstek oluşturur ve yanıtı gösterir.
api-explorer|developer|API Explorer|API Gezgini|Endpoint docs beside runnable examples.|Çalıştırılabilir örneklerin yanında uç nokta belgeleri.
api-documentation|developer|API Documentation|API Belgeleri|All endpoints on one page.|Tüm uç noktalar tek sayfada.
log-viewer|developer|Log Viewer|Günlük Görüntüleyici|Follow, filter and search log lines.|Günlük satırlarını izleme, süzme ve arama.
diagnostics-center|developer|Diagnostics Center|Tanılama Merkezi|Runs real checks on this device.|Bu cihazda gerçek denetimler çalıştırır.
system-monitor|developer|System Monitor|Sistem İzleme|Processor and memory over the last minute.|Son bir dakikanın işlemci ve belleği.
database-explorer|developer|Database Explorer|Veritabanı Gezgini|Tables with a read-only query field.|Salt okunur sorgu alanlı tablolar.
git-workspace|developer|Git Workspace|Git Çalışma Alanı|Stage, commit and see the diff.|Hazırlama, işleme ve farkı görme.
diff-review|developer|Diff Review|Fark İnceleme|Line comments and a verdict.|Satır yorumları ve karar.
test-results|collections|Test Results|Test Sonuçları|Results with failure details.|Hata ayrıntılı sonuçlar.
build-monitor|collections|Build Monitor|Derleme İzleme|Builds by branch and status.|Dala ve duruma göre derlemeler.
deployment-overview|collections|Deployment Overview|Dağıtım Özeti|Versions by environment with rollback.|Ortama göre sürümler ve geri alma.
environment-manager|collections|Environment Manager|Ortam Yöneticisi|Variables with hidden secrets.|Gizli değerli değişkenler.
configuration-editor|developer|Configuration Editor|Yapılandırma Düzenleyici|JSON with live validation and a table view.|Canlı denetimli JSON ve tablo görünümü.`,
  administration: `
admin-dashboard|admin|Admin Dashboard|Yönetim Panosu|Key figures and recent changes.|Temel rakamlar ve son değişiklikler.
user-management|collections|User Management|Kullanıcı Yönetimi|Invite, change role and suspend.|Davet, rol değiştirme ve askıya alma.
user-detail|admin|User Detail|Kullanıcı Ayrıntısı|Role, access and activity of one person.|Bir kişinin rolü, erişimi ve etkinliği.
team-management|collections|Team Management|Ekip Yönetimi|Teams with leads and members.|Lider ve üyeleriyle ekipler.
organization-settings|admin|Organization Settings|Kuruluş Ayarları|Name, domain and data region.|Ad, alan adı ve veri bölgesi.
roles-and-permissions|admin|Roles and Permissions|Roller ve İzinler|Permission matrix by role.|Role göre izin tablosu.
audit-logs|admin|Audit Logs|Denetim Kayıtları|Filterable log with CSV export.|CSV çıktılı, süzülebilir kayıt.
billing|admin|Billing|Faturalandırma|Next payment and invoices.|Sonraki ödeme ve faturalar.
subscription-management|admin|Subscription Management|Abonelik Yönetimi|Change plan with confirmation.|Onaylı plan değişikliği.
usage-limits|admin|Usage Limits|Kullanım Sınırları|Limits and what happens when they are reached.|Sınırlar ve ulaşıldığında olacaklar.
access-management|collections|Access Management|Erişim Yönetimi|Approve, decline and revoke requests.|İstekleri onaylama, reddetme ve geri alma.
activity-history|admin|Activity History|Etkinlik Geçmişi|Activity filtered by person.|Kişiye göre süzülen etkinlik.`,
  system: `
update-center|system|Update Center|Güncelleme Merkezi|Download with progress, then restart.|İlerlemeli indirme, ardından yeniden başlatma.
download-manager|system|Download Manager|İndirme Yöneticisi|Pause, resume and retry transfers.|Aktarımları duraklatma, sürdürme ve yeniden deneme.
notification-center|system|Notification Center|Bildirim Merkezi|Read, unread and dismissed notifications.|Okunmuş, okunmamış ve kapatılmış bildirimler.
permission-manager|system|Permission Manager|İzin Yöneticisi|Permission state by capability.|Yeteneğe göre izin durumu.
recovery-center|system|Recovery Center|Kurtarma Merkezi|Restores unsaved work after a crash.|Çökme sonrası kaydedilmemiş çalışmayı kurtarır.
backup-manager|collections|Backup Manager|Yedek Yöneticisi|Create, restore and delete backups.|Yedek oluşturma, geri yükleme ve silme.
offline-screen|system|Offline Screen|Çevrimdışı Ekranı|Says what still works and checks again.|Neyin çalıştığını söyler ve yeniden denetler.
connection-error|system|Connection Error|Bağlantı Hatası|Server unreachable, with retry.|Sunucuya ulaşılamadığında yeniden deneme.
crash-report|system|Crash Report|Çökme Raporu|Optional report with visible contents.|İçeriği görünen, isteğe bağlı rapor.
maintenance-screen|system|Maintenance Screen|Bakım Ekranı|Expected return time and a check.|Beklenen dönüş saati ve denetim.
empty-workspace|system|Empty Workspace|Boş Çalışma Alanı|Opens or creates the first folder.|İlk klasörü açar ya da oluşturur.
about-window|system|About Window|Hakkında Penceresi|Version, build and license.|Sürüm, derleme ve lisans.
404-page|system|404 Page|404 Sayfası|Page not found.|Sayfa bulunamadı.
403-page|system|403 Page|403 Sayfası|No permission, with an access request.|İzin yok; erişim isteği ile.
500-page|system|500 Page|500 Sayfası|Server error with retry.|Yeniden denemeli sunucu hatası.`,
  marketplace: `
marketplace-home|marketplace|Marketplace Home|Pazar Yeri Ana Sayfası|Popular and new items with search.|Aramalı popüler ve yeni öğeler.
component-catalog|collections|Component Catalog|Bileşen Kataloğu|Components with install commands.|Yükleme komutlu bileşenler.
extension-catalog|collections|Extension Catalog|Eklenti Kataloğu|Extensions in grid, list or table.|Izgara, liste ya da tabloda eklentiler.
marketplace-search|collections|Search and Filter|Arama ve Süzme|Combines words with category, status and author.|Kelimeyi kategori, durum ve geliştiriciyle birleştirir.
product-detail|marketplace|Product Detail|Ürün Ayrıntısı|About, permissions and reviews.|Hakkında, izinler ve yorumlar.
installed-extensions|collections|Installed Extensions|Yüklü Eklentiler|Enable, disable and uninstall.|Etkinleştirme, kapatma ve kaldırma.
extension-updates|collections|Extension Updates|Eklenti Güncellemeleri|Installed and available versions.|Yüklü ve yeni sürümler.
developer-profile|marketplace|Developer Profile|Geliştirici Profili|Publisher details and their extensions.|Yayıncı bilgileri ve eklentileri.
publish-extension|marketplace|Publish Extension|Eklenti Yayımlama|Package upload with validated details.|Denetlenen bilgilerle paket yükleme.
theme-marketplace|collections|Theme Marketplace|Tema Pazarı|Themes by mode and rating.|Moda ve puana göre temalar.
theme-detail|marketplace|Theme Detail|Tema Ayrıntısı|Live preview on real controls.|Gerçek denetimlerde canlı önizleme.`,
  website: `
landing-page|site|Landing Page|Tanıtım Sayfası|The working product is the hero.|Çalışan ürünün kendisi öne çıkar.
documentation-home|site|Documentation Home|Belgeler Ana Sayfası|Index of guides.|Rehberlerin dizini.
documentation-article|site|Documentation Article|Belge Makalesi|Article with table of contents and next page.|İçindekiler ve sonraki sayfa ile makale.
api-reference|site|API Reference|API Başvurusu|Signatures and property tables.|İmzalar ve özellik tabloları.
component-documentation|site|Component Documentation|Bileşen Belgeleri|Live preview, code and props.|Canlı önizleme, kod ve özellikler.
changelog|site|Changelog|Değişiklik Günlüğü|Releases filtered by kind of change.|Değişiklik türüne göre süzülen sürümler.
release-notes|site|Release Notes|Sürüm Notları|One release explained in plain words.|Sade sözlerle anlatılan tek sürüm.
pricing|site|Pricing|Fiyatlar|Plans in one table, with billing answers.|Tek tabloda planlar ve ödeme yanıtları.
contact|site|Contact|İletişim|Validated message form.|Denetlenen mesaj formu.
help-center|site|Help Center|Yardım Merkezi|Search and topics over the same answers.|Aynı yanıtlar üzerinde arama ve konular.
faq|site|FAQ|Sık Sorulanlar|Searchable questions.|Aranabilir sorular.`,
}
export const templates: TemplateEntry[] = Object.entries(table).flatMap(([category, rows]) =>
  rows
    .trim()
    .split("\n")
    .map((row) => {
      const [id, source, en, tr, den, dtr] = row.split("|") as [
        string,
        string,
        string,
        string,
        string,
        string,
      ]
      const [family, page = id] = source.split(":") as [TemplateFamily, string?]
      return {
        id,
        family,
        category: category as TemplateCategory,
        title: [en, tr],
        description: [den, dtr],
        load: async () => {
          const component = (await families[family]()).pages[page]
          if (!component) throw new Error(`Template "${id}" is missing from the ${family} family.`)
          return { default: component }
        },
      }
    }),
)
export const getTemplate = (id: string) => templates.find((t) => t.id === id)
