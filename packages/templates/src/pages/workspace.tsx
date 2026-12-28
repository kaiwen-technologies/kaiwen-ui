"use client"

import {
  Button,
  cn,
  IconButton,
  Input,
  Kbd,
  Text,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
} from "@kaiwen-ui/web"
import { Response } from "@kaiwen-ui/web/response"
import { useLocale } from "@kaiwen-ui/core"
import {
  CommandPalette,
  FileTree,
  headingsToTree,
  InspectorPanel,
  OutlineTree,
  PanelHeader,
  SidebarItem,
  SidebarSection,
  StatusBarItem,
  useWorkspaceTabs,
  type PaletteCommand,
  type TreeNode,
} from "@kaiwen-ui/desktop"
import {
  BookOpenIcon,
  BotIcon,
  CalendarIcon,
  CheckIcon,
  FileTextIcon,
  FilesIcon,
  HashIcon,
  LinkIcon,
  MicIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
} from "lucide-react"
import * as React from "react"
import { EmptyStatePanel, SearchResults, type SearchHit } from "../blocks/data.tsx"
import { SearchForm } from "../blocks/forms.tsx"
import {
  CompactUtilityWindow,
  EditorWorkspace,
  KnowledgeWorkspace,
  SingleSidebarLayout,
} from "../layouts.tsx"
import { NOW } from "../data.ts"
import { useText, type L } from "../text.ts"

export interface Note {
  id: string
  title: string
  folder: string
  body: string
}
const noteSeed: { id: string; title: L; folder: L; body: L }[] = [
  {
    id: "n1",
    title: ["Release plan", "Sürüm planı"],
    folder: ["Projects", "Projeler"],
    body: [
      "# Release plan\n\nVersion 2.4 focuses on **search** and *recording*.\n\n## Before release\n\n- Test on Windows, macOS and Linux\n- Read every Turkish string aloud\n\n## After release\n\nWatch crash reports for two days. See [[Audio notes]]. #release",
      "# Sürüm planı\n\n2.4 sürümü **arama** ve *kayıt* üzerine odaklanıyor.\n\n## Yayından önce\n\n- Windows, macOS ve Linux'ta test et\n- Tüm Türkçe metinleri sesli oku\n\n## Yayından sonra\n\nÇökme raporlarını iki gün izle. Bkz. [[Ses notları]]. #sürüm",
    ],
  },
  {
    id: "n2",
    title: ["Audio notes", "Ses notları"],
    folder: ["Projects", "Projeler"],
    body: [
      "# Audio notes\n\nThe recorder writes 48 kHz mono.\n\n## Levels\n\nSpeech sits near -18 dB. #audio",
      "# Ses notları\n\nKaydedici 48 kHz mono yazıyor.\n\n## Düzeyler\n\nKonuşma -18 dB civarında. #ses",
    ],
  },
  {
    id: "n3",
    title: ["Reading list", "Okuma listesi"],
    folder: ["Personal", "Kişisel"],
    body: [
      "# Reading list\n\n1. Shape of Design\n2. Turkish Grammar\n\n> Small steps, every day. #books",
      "# Okuma listesi\n\n1. Tasarımın Biçimi\n2. Türkçe Dilbilgisi\n\n> Her gün küçük adımlar. #kitap",
    ],
  },
]
export function useNotes() {
  const x = useText()
  const [notes, setNotes] = React.useState<Note[]>(() =>
    noteSeed.map((n) => ({ id: n.id, title: x(n.title), folder: x(n.folder), body: x(n.body) })),
  )
  const n = React.useRef(0)
  return {
    notes,
    update: (id: string, patch: Partial<Note>) =>
      setNotes((l) => l.map((o) => (o.id === id ? { ...o, ...patch } : o))),
    create: (title: string, folder: string) => {
      const id = `new${n.current++}`
      setNotes((l) => [...l, { id, title, folder, body: `# ${title}\n\n` }])
      return id
    },
    move: (id: string, folder: string) => setNotes((l) => l.map((o) => (o.id === id ? { ...o, folder } : o))),
  }
}
export const headingsOf = (body: string) =>
  [...body.matchAll(/^(#{1,6})\s+(.+)$/gm)].map((m, i) => ({ id: `h${i}`, level: m[1].length, text: m[2] }))
export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
const toTree = (notes: Note[]): TreeNode[] =>
  [...new Set(notes.map((n) => n.folder))].map((f) => ({
    id: `folder:${f}`,
    name: f,
    children: notes.filter((n) => n.folder === f).map((n) => ({ id: n.id, name: n.title })),
  }))

type Mode = "edit" | "split" | "read"
function ModeSwitch({
  value,
  onValueChange,
  modes = ["edit", "split", "read"],
}: {
  value: Mode
  onValueChange: (m: Mode) => void
  modes?: Mode[]
}) {
  const x = useText()
  const labels: Record<Mode, L> = { edit: ["Write", "Yaz"], split: ["Split", "Böl"], read: ["Read", "Oku"] }
  return (
    <ToggleGroup
      type="single"
      size="sm"
      variant="outline"
      value={value}
      onValueChange={(v) => v && onValueChange(v as Mode)}
      aria-label={x(["View", "Görünüm"])}
    >
      {modes.map((m) => (
        <ToggleGroupItem key={m} value={m}>
          {x(labels[m])}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
/** Plain-text Markdown editing with a live preview. Links like [[Note]] are shown as emphasis. */
export function MarkdownEditor({
  value,
  onValueChange,
  mode,
  label,
}: {
  value: string
  onValueChange: (v: string) => void
  mode: Mode
  label: string
}) {
  const preview = React.useDeferredValue(value)
  return (
    <div
      className={cn(
        "grid h-full min-h-0",
        mode === "split" && "md:grid-cols-2 md:divide-x rtl:md:divide-x-reverse",
      )}
    >
      {mode !== "read" && (
        <Textarea
          aria-label={label}
          spellCheck
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          className="h-full min-h-64 resize-none rounded-none border-0 bg-transparent px-8 py-6 font-mono text-sm leading-relaxed shadow-none focus-visible:ring-0"
        />
      )}
      {mode !== "edit" && (
        <div className="overflow-auto px-8 py-6">
          <div className="mx-auto max-w-prose">
            <Response>{preview.replace(/\[\[(.+?)\]\]/g, "**$1**")}</Response>
          </div>
        </div>
      )}
    </div>
  )
}
function WordStatus({ text }: { text: string }) {
  const x = useText()
  const { number } = useLocale()
  return (
    <StatusBarItem align="end">
      {x([`${number(countWords(text))} words`, `${number(countWords(text))} kelime`])}
    </StatusBarItem>
  )
}
/** Vault with file tree, tabs, search, outline, backlinks and command palette. */
export function KnowledgeWorkspacePage({ title = "Kaiwen" }: { title?: string }) {
  const x = useText()
  const { lower } = useLocale()
  const n = useNotes()
  const tabs = useWorkspaceTabs(n.notes.slice(0, 2).map((o) => ({ id: o.id, title: o.title })))
  const [view, setView] = React.useState("files")
  const [query, setQuery] = React.useState("")
  const [mode, setMode] = React.useState<Mode>("edit")
  const [palette, setPalette] = React.useState(false)
  const note = n.notes.find((o) => o.id === tabs.value)
  const open = (id: string) => {
    const o = n.notes.find((i) => i.id === id)
    if (o) tabs.open({ id, title: o.title })
  }
  const create = () => {
    const t = x(["Untitled", "Adsız"])
    const id = n.create(t, note?.folder ?? n.notes[0].folder)
    tabs.open({ id, title: t })
  }
  const hits: SearchHit[] = query
    ? n.notes
        .filter((o) => lower(o.title + o.body).includes(lower(query)))
        .map((o) => ({
          id: o.id,
          title: o.title,
          excerpt: o.body.replace(/[#*>\n]+/g, " ").trim(),
          path: o.folder,
          icon: <FileTextIcon />,
        }))
    : []
  const tags = [
    ...new Set(n.notes.flatMap((o) => [...o.body.matchAll(/(?:^|\s)#([\p{L}\d-]+)/gu)].map((m) => m[1]))),
  ]
  const backlinks = note ? n.notes.filter((o) => o.body.includes(`[[${note.title}]]`)) : []
  const commands: PaletteCommand[] = [
    ...n.notes.map((o) => ({
      id: o.id,
      label: o.title,
      group: x(["Notes", "Notlar"]),
      icon: <FileTextIcon />,
      run: () => open(o.id),
    })),
    {
      id: "new",
      label: x(["New note", "Yeni not"]),
      group: x(["Commands", "Komutlar"]),
      icon: <PlusIcon />,
      run: create,
    },
    {
      id: "read",
      label: x(["Toggle reading view", "Okuma görünümünü aç/kapat"]),
      group: x(["Commands", "Komutlar"]),
      icon: <BookOpenIcon />,
      run: () => setMode(mode === "read" ? "edit" : "read"),
    },
  ]
  const sidebars: Record<string, React.ReactElement> = {
    files: (
      <>
        <PanelHeader title={x(["Files", "Dosyalar"])}>
          <IconButton label={x(["New note", "Yeni not"])} onClick={create}>
            <PlusIcon />
          </IconButton>
        </PanelHeader>
        <FileTree
          label={x(["Files", "Dosyalar"])}
          nodes={toTree(n.notes)}
          defaultExpanded={n.notes.map((o) => `folder:${o.folder}`)}
          selected={tabs.value}
          onSelect={(node) => open(node.id)}
          onRename={(id, name) => {
            n.update(id, { title: name })
            tabs.setTabs((l) => l.map((t) => (t.id === id ? { ...t, title: name } : t)))
          }}
        />
      </>
    ),
    search: (
      <>
        <PanelHeader title={x(["Search", "Ara"])} />
        <div className="p-2">
          <SearchForm value={query} onValueChange={setQuery} />
        </div>
        {query && <SearchResults hits={hits} query={query} onOpen={open} />}
      </>
    ),
    tags: (
      <>
        <PanelHeader title={x(["Tags", "Etiketler"])} />
        <div className="p-1">
          {tags.map((t) => (
            <SidebarItem
              key={t}
              icon={<HashIcon />}
              onClick={() => {
                setQuery(`#${t}`)
                setView("search")
              }}
            >
              {t}
            </SidebarItem>
          ))}
        </div>
      </>
    ),
  }
  return (
    <>
      <KnowledgeWorkspace
        title={title}
        open={{ secondary: true }}
        activity={{
          value: view,
          onValueChange: setView,
          items: [
            { id: "files", label: x(["Files", "Dosyalar"]), icon: <FilesIcon /> },
            { id: "search", label: x(["Search", "Ara"]), icon: <SearchIcon /> },
            { id: "tags", label: x(["Tags", "Etiketler"]), icon: <HashIcon /> },
          ],
        }}
        primary={sidebars[view]}
        tabs={{
          tabs: tabs.tabs,
          value: tabs.value,
          onValueChange: tabs.setValue,
          onClose: tabs.close,
          onReorder: tabs.setTabs,
          onNewTab: create,
          panelId: "note-panel",
        }}
        secondary={
          note && (
            <InspectorPanel title={x(["Outline", "Anahat"])}>
              <OutlineTree
                label={x(["Outline", "Anahat"])}
                headings={headingsOf(note.body)}
                defaultExpanded={headingsToTree(headingsOf(note.body)).map((h) => h.id)}
              />
              <SidebarSection title={x(["Linked from", "Bağlantı verenler"])}>
                {backlinks.length ? (
                  backlinks.map((b) => (
                    <SidebarItem key={b.id} icon={<LinkIcon />} onClick={() => open(b.id)}>
                      {b.title}
                    </SidebarItem>
                  ))
                ) : (
                  <p className="text-muted-foreground px-2 text-xs">
                    {x(["No links yet", "Henüz bağlantı yok"])}
                  </p>
                )}
              </SidebarSection>
            </InspectorPanel>
          )
        }
        statusBar={
          <>
            <StatusBarItem icon={<SearchIcon />} onClick={() => setPalette(true)}>
              {x(["Commands", "Komutlar"])} <Kbd>Ctrl K</Kbd>
            </StatusBarItem>
            {note && <WordStatus text={note.body} />}
          </>
        }
      >
        {note ? (
          <div className="flex h-full flex-col">
            <div className="flex justify-end p-2">
              <ModeSwitch value={mode} onValueChange={setMode} />
            </div>
            <div className="min-h-0 flex-1">
              <MarkdownEditor
                label={note.title}
                value={note.body}
                onValueChange={(body) => n.update(note.id, { body })}
                mode={mode}
              />
            </div>
          </div>
        ) : (
          <EmptyStatePanel
            className="h-full"
            title={["No note open", "Açık not yok"]}
            action={{ label: ["New note", "Yeni not"], onSelect: create }}
          />
        )}
      </KnowledgeWorkspace>
      <CommandPalette commands={commands} open={palette} onOpenChange={setPalette} shortcut="Ctrl+K" />
    </>
  )
}
export function NotesWorkspacePage() {
  const x = useText()
  const n = useNotes()
  const { lower } = useLocale()
  const [id, setId] = React.useState(n.notes[0].id)
  const [query, setQuery] = React.useState("")
  const note = n.notes.find((o) => o.id === id)!
  const shown = n.notes.filter((o) => lower(o.title + o.body).includes(lower(query)))
  return (
    <SingleSidebarLayout
      title={x(["Notes", "Notlar"])}
      statusBar={<WordStatus text={note.body} />}
      primary={
        <div className="p-2">
          <div className="mb-2 flex gap-1">
            <SearchForm className="flex-1" value={query} onValueChange={setQuery} />
            <IconButton
              label={x(["New note", "Yeni not"])}
              onClick={() => setId(n.create(x(["Untitled", "Adsız"]), note.folder))}
            >
              <PlusIcon />
            </IconButton>
          </div>
          <ul>
            {shown.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  aria-current={o.id === id || undefined}
                  onClick={() => setId(o.id)}
                  className={cn(
                    "hover:bg-accent focus-visible:ring-ring w-full rounded-md p-2 text-start outline-none focus-visible:ring-2",
                    o.id === id && "bg-surface-selected",
                  )}
                >
                  <span className="block truncate text-sm font-medium">{o.title}</span>
                  <span className="text-muted-foreground line-clamp-1 text-xs">
                    {o.body.replace(/^#.*$/m, "").replace(/[#*>]/g, "").trim()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <div className="mx-auto flex h-full max-w-3xl flex-col px-8 pt-8">
        <Input
          aria-label={x(["Title", "Başlık"])}
          value={note.title}
          onChange={(e) => n.update(id, { title: e.target.value })}
          className="h-auto border-0 bg-transparent px-0 text-2xl font-semibold shadow-none focus-visible:ring-0"
        />
        <Textarea
          aria-label={x(["Note", "Not"])}
          value={note.body}
          onChange={(e) => n.update(id, { body: e.target.value })}
          className="mt-3 flex-1 resize-none border-0 bg-transparent px-0 leading-relaxed shadow-none focus-visible:ring-0"
        />
      </div>
    </SingleSidebarLayout>
  )
}
export function JournalPage() {
  const x = useText()
  const { date } = useLocale()
  const days = Array.from({ length: 10 }, (_, i) => NOW - i * 864e5)
  const [day, setDay] = React.useState(NOW)
  const [entries, setEntries] = React.useState<Record<number, string>>(() => ({
    [NOW]: x([
      "Finished the search panel. It feels calm now.",
      "Arama panelini bitirdim. Artık sakin hissettiriyor.",
    ]),
    [NOW - 2 * 864e5]: x(["Long walk, one good idea.", "Uzun yürüyüş, iyi bir fikir."]),
  }))
  const prompts: L[] = [
    ["What went well today?", "Bugün ne iyi gitti?"],
    ["What is still open?", "Ne hâlâ açık?"],
    ["What did you notice?", "Neyi fark ettin?"],
  ]
  const add = (p: L) =>
    setEntries({ ...entries, [day]: `${entries[day] ? `${entries[day]}\n\n` : ""}${x(p)}\n` })
  return (
    <SingleSidebarLayout
      title={x(["Journal", "Günlük"])}
      primary={
        <nav aria-label={x(["Days", "Günler"])} className="p-2">
          {days.map((d) => (
            <SidebarItem
              key={d}
              icon={<CalendarIcon />}
              active={d === day}
              trailing={
                entries[d] ? (
                  <CheckIcon className="size-3.5" aria-label={x(["Written", "Yazıldı"])} />
                ) : undefined
              }
              onClick={() => setDay(d)}
            >
              {date(d, { weekday: "long", day: "numeric", month: "short" })}
            </SidebarItem>
          ))}
        </nav>
      }
      statusBar={<WordStatus text={entries[day] ?? ""} />}
    >
      <div className="mx-auto flex h-full max-w-2xl flex-col px-8 pt-8">
        <Text variant="title">{date(day, { dateStyle: "full" })}</Text>
        <Textarea
          aria-label={x(["Entry", "Kayıt"])}
          placeholder={x(["Write about the day", "Günü yaz"])}
          value={entries[day] ?? ""}
          onChange={(e) => setEntries({ ...entries, [day]: e.target.value })}
          className="mt-4 flex-1 resize-none border-0 bg-transparent px-0 leading-relaxed shadow-none focus-visible:ring-0"
        />
        <div className="flex flex-wrap gap-2 py-4">
          {prompts.map((p) => (
            <Button key={p[0]} size="sm" variant="outline" onClick={() => add(p)}>
              {x(p)}
            </Button>
          ))}
        </div>
      </div>
    </SingleSidebarLayout>
  )
}
export function MarkdownEditorPage() {
  const x = useText()
  const [body, setBody] = React.useState(() => x(noteSeed[0].body))
  const [mode, setMode] = React.useState<Mode>("split")
  return (
    <EditorWorkspace
      title={x(["Release plan.md", "Sürüm planı.md"])}
      primary={
        <>
          <PanelHeader title={x(["Outline", "Anahat"])} />
          <OutlineTree
            label={x(["Outline", "Anahat"])}
            headings={headingsOf(body)}
            defaultExpanded={["h0"]}
          />
        </>
      }
      tabs={{
        tabs: [{ id: "a", title: x(["Release plan", "Sürüm planı"]), icon: <PencilIcon />, closable: false }],
        value: "a",
        onValueChange: () => {},
        panelId: "md-panel",
      }}
      statusBar={
        <>
          <StatusBarItem>Markdown</StatusBarItem>
          <WordStatus text={body} />
        </>
      }
    >
      <div className="flex h-full flex-col">
        <div className="flex justify-end p-2">
          <ModeSwitch value={mode} onValueChange={setMode} />
        </div>
        <div className="min-h-0 flex-1">
          <MarkdownEditor
            label={x(["Markdown", "Markdown"])}
            value={body}
            onValueChange={setBody}
            mode={mode}
          />
        </div>
      </div>
    </EditorWorkspace>
  )
}
/** Block document: each paragraph is its own field. Enter adds one, Backspace on an empty one removes it. */
export function DocumentEditorPage() {
  const x = useText()
  type Block = { id: number; type: "h1" | "h2" | "p" | "quote"; text: string }
  const [blocks, setBlocks] = React.useState<Block[]>(() => [
    { id: 1, type: "h1", text: x(["Interview guide", "Görüşme rehberi"]) },
    {
      id: 2,
      type: "p",
      text: x([
        "Use this guide to keep interviews short and comparable.",
        "Görüşmeleri kısa ve karşılaştırılabilir tutmak için bu rehberi kullanın.",
      ]),
    },
    { id: 3, type: "h2", text: x(["Opening", "Açılış"]) },
    {
      id: 4,
      type: "quote",
      text: x([
        "Tell me about the last time you recorded something.",
        "En son ne zaman bir şey kaydettiğinizi anlatın.",
      ]),
    },
  ])
  const [active, setActive] = React.useState(2)
  const root = React.useRef<HTMLDivElement>(null)
  const seq = React.useRef(5)
  const focus = (id: number) =>
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-block="${id}"]`)?.focus())
  const styles: Record<Block["type"], string> = {
    h1: "text-2xl font-semibold",
    h2: "text-lg font-semibold",
    p: "",
    quote: "border-s-2 ps-3 text-muted-foreground",
  }
  const names: Record<Block["type"], L> = {
    h1: ["Title", "Başlık"],
    h2: ["Heading", "Alt başlık"],
    p: ["Text", "Metin"],
    quote: ["Quote", "Alıntı"],
  }
  const current = blocks.find((b) => b.id === active)
  return (
    <SingleSidebarLayout
      title={x(["Interview guide", "Görüşme rehberi"])}
      primary={
        <>
          <PanelHeader title={x(["Outline", "Anahat"])} />
          <OutlineTree
            label={x(["Outline", "Anahat"])}
            defaultExpanded={["1"]}
            headings={blocks
              .filter((b) => b.type[0] === "h")
              .map((b) => ({ id: String(b.id), text: b.text, level: b.type === "h1" ? 1 : 2 }))}
            onSelect={(node) => focus(+node.id)}
          />
        </>
      }
      statusBar={<WordStatus text={blocks.map((b) => b.text).join(" ")} />}
    >
      <div ref={root} className="mx-auto max-w-2xl px-8 py-6">
        <ToggleGroup
          type="single"
          size="sm"
          className="mb-4"
          aria-label={x(["Block style", "Blok biçimi"])}
          value={current?.type ?? ""}
          onValueChange={(v) =>
            v && setBlocks(blocks.map((b) => (b.id === active ? { ...b, type: v as Block["type"] } : b)))
          }
        >
          {(Object.keys(names) as Block["type"][]).map((t) => (
            <ToggleGroupItem key={t} value={t}>
              {x(names[t])}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {blocks.map((b, i) => (
          <Textarea
            key={b.id}
            data-block={b.id}
            rows={1}
            aria-label={`${x(names[b.type])} ${i + 1}`}
            value={b.text}
            onFocus={() => setActive(b.id)}
            onChange={(e) =>
              setBlocks(blocks.map((o) => (o.id === b.id ? { ...o, text: e.target.value } : o)))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                const id = seq.current++
                const at = e.currentTarget.selectionStart
                setBlocks(
                  blocks.flatMap((o) =>
                    o.id === b.id
                      ? [
                          { ...o, text: o.text.slice(0, at) },
                          { id, type: "p" as const, text: o.text.slice(at) },
                        ]
                      : [o],
                  ),
                )
                focus(id)
              }
              if (e.key === "Backspace" && !b.text && blocks.length > 1) {
                e.preventDefault()
                setBlocks(blocks.filter((o) => o.id !== b.id))
                focus((blocks[i - 1] ?? blocks[1]).id)
              }
            }}
            className={cn(
              "field-sizing-content min-h-0 resize-none rounded-none border-0 bg-transparent px-0 py-1.5 leading-relaxed shadow-none focus-visible:ring-0",
              styles[b.type],
            )}
          />
        ))}
      </div>
    </SingleSidebarLayout>
  )
}
export function UniversalSearchPage() {
  const x = useText()
  const { lower } = useLocale()
  const n = useNotes()
  const [query, setQuery] = React.useState("")
  const [kind, setKind] = React.useState("all")
  const [opened, setOpened] = React.useState<string>()
  const all: (SearchHit & { kind: string })[] = [
    ...n.notes.map((o) => ({
      id: o.id,
      kind: "notes",
      title: o.title,
      excerpt: o.body.replace(/[#*>\n]+/g, " ").trim(),
      path: o.folder,
      icon: <FileTextIcon />,
    })),
    {
      id: "a1",
      kind: "audio",
      title: "Interview 04.wav",
      excerpt: x(["Buffering is stable now", "Tamponlama artık kararlı"]),
      path: x(["Recordings", "Kayıtlar"]),
      icon: <MicIcon />,
    },
    {
      id: "g1",
      kind: "agents",
      title: "Researcher",
      excerpt: x(["Reads sources and cites them", "Kaynakları okur ve alıntılar"]),
      path: x(["Agents", "Ajanlar"]),
      icon: <BotIcon />,
    },
    {
      id: "s1",
      kind: "settings",
      title: x(["Appearance", "Görünüm"]),
      excerpt: x(["Theme, density and text size", "Tema, yoğunluk ve yazı boyutu"]),
      path: x(["Settings", "Ayarlar"]),
      icon: <SettingsIcon />,
    },
  ]
  const kinds: [string, L][] = [
    ["all", ["Everything", "Her şey"]],
    ["notes", ["Notes", "Notlar"]],
    ["audio", ["Audio", "Ses"]],
    ["agents", ["Agents", "Ajanlar"]],
    ["settings", ["Settings", "Ayarlar"]],
  ]
  const hits = all.filter(
    (h) => (kind === "all" || h.kind === kind) && lower(h.title + h.excerpt).includes(lower(query)),
  )
  return (
    <div className="mx-auto flex size-full max-w-2xl flex-col gap-3 overflow-auto px-4 py-10">
      <Text variant="title">{x(["Search", "Ara"])}</Text>
      <SearchForm
        value={query}
        onValueChange={setQuery}
        placeholder={x(["Notes, recordings, agents, settings", "Notlar, kayıtlar, ajanlar, ayarlar"])}
      />
      <ToggleGroup
        type="single"
        size="sm"
        className="flex-wrap"
        aria-label={x(["Kind", "Tür"])}
        value={kind}
        onValueChange={(v) => v && setKind(v)}
      >
        {kinds.map(([id, l]) => (
          <ToggleGroupItem key={id} value={id}>
            {x(l)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <SearchResults hits={hits} query={query} onOpen={setOpened} />
      <p role="status" className="text-muted-foreground text-xs">
        {opened && `${x(["Opened", "Açıldı"])}: ${all.find((h) => h.id === opened)?.title}`}
      </p>
    </div>
  )
}
export function QuickCapturePage() {
  const x = useText()
  const [text, setText] = React.useState("")
  const [saved, setSaved] = React.useState<string[]>([])
  const save = () => {
    if (text.trim()) {
      setSaved([text.trim(), ...saved])
      setText("")
    }
  }
  return (
    <div className="flex size-full items-center justify-center p-4">
      <CompactUtilityWindow
        className="max-w-sm"
        title={x(["Quick capture", "Hızlı not"])}
        footer={
          <>
            <span className="text-muted-foreground me-auto text-xs">
              <Kbd>Ctrl ↵</Kbd> {x(["to save", "ile kaydet"])}
            </span>
            <Button size="sm" disabled={!text.trim()} onClick={save}>
              {x(["Save", "Kaydet"])}
            </Button>
          </>
        }
      >
        <Textarea
          aria-label={x(["Note", "Not"])}
          rows={4}
          placeholder={x(["What is on your mind?", "Aklınızda ne var?"])}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) save()
          }}
        />
        <div role="status" className="text-muted-foreground mt-2 text-xs">
          {saved.length > 0 &&
            x([
              `Saved to inbox: ${saved[0].slice(0, 40)}`,
              `Gelen kutusuna kaydedildi: ${saved[0].slice(0, 40)}`,
            ])}
        </div>
      </CompactUtilityWindow>
    </div>
  )
}
export const pages = {
  "knowledge-workspace": KnowledgeWorkspacePage,
  "notes-workspace": NotesWorkspacePage,
  journal: JournalPage,
  "markdown-editor": MarkdownEditorPage,
  "document-editor": DocumentEditorPage,
  "universal-search": UniversalSearchPage,
  "quick-capture": QuickCapturePage,
}
