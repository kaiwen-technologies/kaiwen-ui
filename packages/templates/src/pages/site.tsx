"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import {
  ArrowRightIcon,
  BookOpenIcon,
  BotIcon,
  CreditCardIcon,
  MicIcon,
  RocketIcon,
  SearchIcon,
  SettingsIcon,
} from "lucide-react"
import * as React from "react"
import { CodeSnippet } from "../blocks/code.tsx"
import { EmptyStatePanel, SearchResults } from "../blocks/data.tsx"
import { authFields, SchemaForm, SearchForm } from "../blocks/forms.tsx"
import { TopNavigation } from "../blocks/navigation.tsx"
import { DocumentationLayout, Embedded, TopNavigationLayout } from "../layouts.tsx"
import { minutesAgo, wait } from "../data.ts"
import { useText, type L } from "../text.ts"
import { PlanTable } from "./admin.tsx"
import { KnowledgeWorkspacePage } from "./workspace.tsx"

const nav = [
  { id: "product", label: ["Product", "Ürün"] as L },
  { id: "docs", label: ["Docs", "Belgeler"] as L },
  { id: "pricing", label: ["Pricing", "Fiyatlar"] as L },
  { id: "changelog", label: ["Changelog", "Değişiklikler"] as L },
]
export function SiteFrame({
  current,
  children,
  onNavigate = () => {},
}: {
  current: string
  children: React.ReactNode
  onNavigate?: (id: string) => void
}) {
  const x = useText()
  return (
    <TopNavigationLayout
      brand={<span className="font-medium">Kaiwen</span>}
      navigation={<TopNavigation items={nav} value={current} onNavigate={onNavigate} />}
      actions={
        <Button size="sm" onClick={() => onNavigate("download")}>
          {x(["Download", "İndir"])}
        </Button>
      }
      footer={
        <p className="text-muted-foreground mx-auto max-w-5xl px-6 py-6 text-xs">
          {x(["Example site built with Kaiwen UI.", "Kaiwen UI ile yapılmış örnek site."])}
        </p>
      }
    >
      {children}
    </TopNavigationLayout>
  )
}
const Page = ({ children, wide }: { children: React.ReactNode; wide?: boolean }) => (
  <div className={`mx-auto grid gap-8 px-6 py-12 ${wide ? "max-w-5xl" : "max-w-2xl"}`}>{children}</div>
)
const Title = ({ title, lead }: { title: L; lead?: L }) => {
  const x = useText()
  return (
    <div>
      <Text variant="title" className="text-3xl leading-tight font-semibold tracking-tight text-balance">
        {x(title)}
      </Text>
      {lead && <p className="text-muted-foreground mt-3 max-w-xl text-lg text-pretty">{x(lead)}</p>}
    </div>
  )
}

/** The product itself is the hero: the preview below the headline is the real workspace, not a picture. */
export function LandingPage() {
  const x = useText()
  const parts: [React.ReactNode, L, L][] = [
    [
      <BookOpenIcon key="i" />,
      ["Plain files", "Düz dosyalar"],
      [
        "Notes are Markdown in a folder you choose. Any editor can open them.",
        "Notlar, seçtiğiniz klasördeki Markdown dosyalarıdır. Her düzenleyici açabilir.",
      ],
    ],
    [
      <MicIcon key="i" />,
      ["Recording and transcripts", "Kayıt ve metin"],
      [
        "Record, read along and jump to any sentence.",
        "Kaydedin, metni izleyin, istediğiniz cümleye atlayın.",
      ],
    ],
    [
      <BotIcon key="i" />,
      ["Agents that ask first", "Önce soran ajanlar"],
      [
        "You see each step and approve anything that changes files.",
        "Her adımı görür, dosya değiştiren her şeyi siz onaylarsınız.",
      ],
    ],
  ]
  return (
    <SiteFrame current="product">
      <Page wide>
        <Title
          title={["Notes, recordings and agents in one window", "Notlar, kayıtlar ve ajanlar tek pencerede"]}
          lead={["Works offline, on your own files.", "Çevrimdışı ve kendi dosyalarınız üzerinde çalışır."]}
        />
        <div className="flex gap-2">
          <Button size="lg">{x(["Download for Windows", "Windows için indir"])}</Button>
          <Button size="lg" variant="ghost">
            {x(["Read the docs", "Belgeleri oku"])}
            <ArrowRightIcon className="rtl:rotate-180" />
          </Button>
        </div>
        <div className="h-[30rem] overflow-hidden rounded-lg border">
          <Embedded>
            <KnowledgeWorkspacePage />
          </Embedded>
        </div>
        <dl className="grid gap-x-10 gap-y-6 md:grid-cols-3">
          {parts.map(([icon, t, d]) => (
            <div key={t[0]}>
              <dt className="flex items-center gap-2 font-medium [&_svg]:size-4">
                {icon}
                {x(t)}
              </dt>
              <dd className="text-muted-foreground mt-1 text-sm">{x(d)}</dd>
            </div>
          ))}
        </dl>
      </Page>
    </SiteFrame>
  )
}
interface Doc {
  id: string
  title: L
  group: L
  intro: L
  sections: { id: string; title: L; text: L; code?: string }[]
}
const docs: Doc[] = [
  {
    id: "install",
    title: ["Install", "Kurulum"],
    group: ["Start", "Başlangıç"],
    intro: ["You need React 19 and Tailwind CSS 4.", "React 19 ve Tailwind CSS 4 gerekir."],
    sections: [
      {
        id: "package",
        title: ["Add the package", "Paketi ekleyin"],
        text: ["Install the package with your package manager.", "Paketi, paket yöneticinizle yükleyin."],
        code: "pnpm add @kaiwen-ui/web",
      },
      {
        id: "styles",
        title: ["Import the styles", "Stilleri içe aktarın"],
        text: ["Add one line to your main CSS file.", "Ana CSS dosyanıza tek satır ekleyin."],
        code: '@import "tailwindcss";\n@import "@kaiwen-ui/web/styles.css";',
      },
    ],
  },
  {
    id: "themes",
    title: ["Themes", "Temalar"],
    group: ["Start", "Başlangıç"],
    intro: [
      "Themes are sets of tokens. Components read only tokens.",
      "Temalar jeton kümeleridir. Bileşenler yalnızca jetonları okur.",
    ],
    sections: [
      {
        id: "switch",
        title: ["Switch the mode", "Modu değiştirin"],
        text: [
          "Wrap your app in ThemeProvider and call setMode.",
          "Uygulamanızı ThemeProvider ile sarın ve setMode çağırın.",
        ],
        code: 'const { setMode } = useTheme()\nsetMode("dark")',
      },
    ],
  },
  {
    id: "locale",
    title: ["Languages", "Diller"],
    group: ["Guides", "Rehberler"],
    intro: ["English and Turkish are included.", "İngilizce ve Türkçe dahildir."],
    sections: [
      {
        id: "add",
        title: ["Add a language", "Dil ekleyin"],
        text: [
          "Pass a message catalog with the same keys.",
          "Aynı anahtarlara sahip bir ileti kataloğu verin.",
        ],
      },
    ],
  },
]
function DocsFrame({
  id,
  onOpen,
  toc,
  children,
}: {
  id: string
  onOpen: (id: string) => void
  toc?: React.ReactNode
  children: React.ReactNode
}) {
  const x = useText()
  return (
    <DocumentationLayout
      header={<span className="font-medium">Kaiwen {x(["Docs", "Belgeler"])}</span>}
      toc={toc}
      navigation={
        <nav aria-label={x(["Documentation", "Belgeler"])}>
          {[...new Set(docs.map((d) => d.group))]
            .filter((g, i, all) => all.findIndex((o) => o[0] === g[0]) === i)
            .map((g) => (
              <div key={g[0]} className="mb-4">
                <p className="mb-1 text-xs font-medium">{x(g)}</p>
                {docs
                  .filter((d) => d.group[0] === g[0])
                  .map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      aria-current={d.id === id ? "page" : undefined}
                      onClick={() => onOpen(d.id)}
                      className="text-muted-foreground hover:text-foreground aria-[current]:text-foreground focus-visible:ring-ring block w-full rounded-sm py-1 text-start text-sm outline-none focus-visible:ring-2 aria-[current]:font-medium"
                    >
                      {x(d.title)}
                    </button>
                  ))}
              </div>
            ))}
        </nav>
      }
    >
      {children}
    </DocumentationLayout>
  )
}
function DocArticle({ doc, onOpen }: { doc: Doc; onOpen: (id: string) => void }) {
  const x = useText()
  const next = docs[docs.indexOf(doc) + 1]
  return (
    <article>
      <Text variant="title">{x(doc.title)}</Text>
      <p className="text-muted-foreground mt-2">{x(doc.intro)}</p>
      {doc.sections.map((s) => (
        <section key={s.id} id={s.id} className="mt-8">
          <Text variant="heading" as="h2">
            {x(s.title)}
          </Text>
          <p className="my-2">{x(s.text)}</p>
          {s.code && <CodeSnippet code={s.code} />}
        </section>
      ))}
      {next && (
        <Button variant="outline" className="mt-10" onClick={() => onOpen(next.id)}>
          {x(["Next", "Sonraki"])}: {x(next.title)}
          <ArrowRightIcon className="rtl:rotate-180" />
        </Button>
      )}
    </article>
  )
}
export function DocumentationArticlePage({ initial = "install" }: { initial?: string }) {
  const x = useText()
  const [id, setId] = React.useState(initial)
  const doc = docs.find((d) => d.id === id)!
  return (
    <DocsFrame
      id={id}
      onOpen={setId}
      toc={
        <nav aria-label={x(["On this page", "Bu sayfada"])}>
          <p className="mb-1 text-xs font-medium">{x(["On this page", "Bu sayfada"])}</p>
          {doc.sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="text-muted-foreground hover:text-foreground block py-1 text-sm"
            >
              {x(s.title)}
            </a>
          ))}
        </nav>
      }
    >
      <DocArticle doc={doc} onOpen={setId} />
    </DocsFrame>
  )
}
export function DocumentationHomePage() {
  const x = useText()
  const [id, setId] = React.useState("")
  const doc = docs.find((d) => d.id === id)
  return (
    <DocsFrame id={id} onOpen={setId}>
      {doc ? (
        <DocArticle doc={doc} onOpen={setId} />
      ) : (
        <>
          <Text variant="title">{x(["Documentation", "Belgeler"])}</Text>
          <p className="text-muted-foreground mt-2">
            {x([
              "Start with the installation, then pick a guide.",
              "Kurulumla başlayın, sonra bir rehber seçin.",
            ])}
          </p>
          <ul className="divide-separator mt-6 divide-y border-y">
            {docs.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => setId(d.id)}
                  className="hover:bg-accent focus-visible:ring-ring flex w-full items-center gap-3 px-1 py-3 text-start outline-none focus-visible:ring-2"
                >
                  <span className="flex-1">
                    <span className="block font-medium">{x(d.title)}</span>
                    <span className="text-muted-foreground text-sm">{x(d.intro)}</span>
                  </span>
                  <ArrowRightIcon className="text-muted-foreground size-4 rtl:rotate-180" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </DocsFrame>
  )
}
type Prop = [name: string, type: string, fallback: string, description: L]
const PropsTable = ({ rows }: { rows: Prop[] }) => {
  const x = useText()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {(
            [
              ["Prop", "Özellik"],
              ["Type", "Tür"],
              ["Default", "Varsayılan"],
              ["Description", "Açıklama"],
            ] as L[]
          ).map((h) => (
            <TableHead key={h[0]}>{x(h)}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r[0]}>
            <TableCell className="font-mono text-xs">{r[0]}</TableCell>
            <TableCell className="text-muted-foreground font-mono text-xs">{r[1]}</TableCell>
            <TableCell className="font-mono text-xs">{r[2]}</TableCell>
            <TableCell className="whitespace-normal">{x(r[3])}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
export function ApiReferencePage() {
  const x = useText()
  const hooks: { id: string; sign: string; text: L; props: Prop[] }[] = [
    {
      id: "useTheme",
      sign: "useTheme(): ThemeState",
      text: ["Reads and changes the active theme.", "Etkin temayı okur ve değiştirir."],
      props: [
        ["mode", '"light" | "dark" | "system"', "system", ["Chosen mode", "Seçilen mod"]],
        ["setMode", "(mode) => void", "–", ["Changes and saves the mode", "Modu değiştirir ve kaydeder"]],
      ],
    },
    {
      id: "useLocale",
      sign: "useLocale(): LocaleState",
      text: [
        "Translations and formatters for the active language.",
        "Etkin dil için çeviriler ve biçimlendiriciler.",
      ],
      props: [
        ["locale", "string", "en", ["Active language", "Etkin dil"]],
        ["date", "(value, options?) => string", "–", ["Formats a date", "Tarihi biçimlendirir"]],
      ],
    },
  ]
  return (
    <DocumentationLayout
      header={<span className="font-medium">{x(["API reference", "API başvurusu"])}</span>}
      navigation={
        <nav aria-label="API">
          {hooks.map((h) => (
            <a
              key={h.id}
              href={`#${h.id}`}
              className="text-muted-foreground hover:text-foreground block py-1 font-mono text-xs"
            >
              {h.id}
            </a>
          ))}
        </nav>
      }
    >
      <Text variant="title">{x(["Hooks", "Kancalar"])}</Text>
      {hooks.map((h) => (
        <section key={h.id} id={h.id} className="mt-8">
          <h2 className="font-mono text-sm font-medium">{h.sign}</h2>
          <p className="text-muted-foreground my-2">{x(h.text)}</p>
          <PropsTable rows={h.props} />
        </section>
      ))}
    </DocumentationLayout>
  )
}
export function ComponentDocumentationPage() {
  const x = useText()
  const [size, setSize] = React.useState<"sm" | "default" | "lg">("default")
  return (
    <DocumentationLayout
      header={<span className="font-medium">{x(["Components", "Bileşenler"])}</span>}
      navigation={
        <nav aria-label={x(["Components", "Bileşenler"])}>
          <a href="#button" aria-current="page" className="block py-1 text-sm font-medium">
            Button
          </a>
        </nav>
      }
    >
      <Text variant="title">Button</Text>
      <p className="text-muted-foreground mt-2">
        {x([
          "Starts an action. Use a link to move between pages.",
          "Bir eylem başlatır. Sayfalar arası geçiş için bağlantı kullanın.",
        ])}
      </p>
      <Tabs defaultValue="preview" className="mt-6">
        <TabsList>
          <TabsTrigger value="preview">{x(["Preview", "Önizleme"])}</TabsTrigger>
          <TabsTrigger value="code">{x(["Code", "Kod"])}</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          <div className="flex flex-col items-center gap-4 rounded-lg border p-10">
            <Button size={size}>{x(["Save", "Kaydet"])}</Button>
            <div className="flex gap-1">
              {(["sm", "default", "lg"] as const).map((s) => (
                <Button
                  key={s}
                  size="xs"
                  variant="ghost"
                  aria-pressed={s === size}
                  onClick={() => setSize(s)}
                >
                  {s}
                </Button>
              ))}
            </div>
          </div>
        </TabsContent>
        <TabsContent value="code">
          <CodeSnippet
            code={`<Button${size === "default" ? "" : ` size="${size}"`}>${x(["Save", "Kaydet"])}</Button>`}
          />
        </TabsContent>
      </Tabs>
      <Text variant="heading" as="h2" className="mt-8 mb-2">
        {x(["Props", "Özellikler"])}
      </Text>
      <PropsTable
        rows={[
          ["variant", '"default" | "outline" | "ghost" | …', "default", ["Visual weight", "Görsel ağırlık"]],
          [
            "size",
            '"sm" | "default" | "lg" | "icon"',
            "default",
            ["Height and padding", "Yükseklik ve boşluk"],
          ],
          [
            "asChild",
            "boolean",
            "false",
            ["Renders the child element instead", "Bunun yerine alt öğeyi çizer"],
          ],
        ]}
      />
    </DocumentationLayout>
  )
}
const releases: { version: string; at: number; notes: { kind: "new" | "fix" | "change"; text: L }[] }[] = [
  {
    version: "2.4.0",
    at: minutesAgo(60),
    notes: [
      { kind: "new", text: ["Search inside transcripts", "Metinlerin içinde arama"] },
      {
        kind: "fix",
        text: ["The recorder keeps its level after sleep", "Kaydedici uyku sonrasında düzeyini koruyor"],
      },
    ],
  },
  {
    version: "2.3.1",
    at: minutesAgo(17280),
    notes: [
      { kind: "fix", text: ["Tabs keep focus when one is closed", "Bir sekme kapanınca odak korunuyor"] },
    ],
  },
  {
    version: "2.3.0",
    at: minutesAgo(43200),
    notes: [
      { kind: "new", text: ["Agent approvals", "Ajan onayları"] },
      { kind: "change", text: ["Settings are searchable", "Ayarlarda arama yapılabiliyor"] },
    ],
  },
]
export function ChangelogPage() {
  const x = useText()
  const { date } = useLocale()
  const [kind, setKind] = React.useState("")
  const kinds: Record<string, L> = {
    new: ["New", "Yeni"],
    fix: ["Fix", "Düzeltme"],
    change: ["Change", "Değişiklik"],
  }
  return (
    <SiteFrame current="changelog">
      <Page>
        <Title title={["Changelog", "Değişiklikler"]} />
        <div className="flex gap-1" role="group" aria-label={x(["Filter", "Filtrele"])}>
          {["", ...Object.keys(kinds)].map((k) => (
            <Button
              key={k}
              size="sm"
              variant={k === kind ? "secondary" : "ghost"}
              aria-pressed={k === kind}
              onClick={() => setKind(k)}
            >
              {x(k ? kinds[k] : ["All", "Tümü"])}
            </Button>
          ))}
        </div>
        {releases
          .map((r) => ({ ...r, notes: r.notes.filter((n) => !kind || n.kind === kind) }))
          .filter((r) => r.notes.length)
          .map((r) => (
            <section key={r.version} className="border-t pt-5">
              <div className="mb-3 flex items-baseline gap-3">
                <Text variant="heading" as="h2">
                  {r.version}
                </Text>
                <time className="text-muted-foreground text-sm" dateTime={new Date(r.at).toISOString()}>
                  {date(r.at, { dateStyle: "long" })}
                </time>
              </div>
              <ul className="grid gap-2">
                {r.notes.map((n) => (
                  <li key={n.text[0]} className="flex gap-3">
                    <Badge variant="outline" className="w-20 shrink-0">
                      {x(kinds[n.kind])}
                    </Badge>
                    {x(n.text)}
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </Page>
    </SiteFrame>
  )
}
export function ReleaseNotesPage() {
  const x = useText()
  const { date } = useLocale()
  const r = releases[0]
  return (
    <SiteFrame current="changelog">
      <Page>
        <div>
          <p className="text-muted-foreground text-sm">{date(r.at, { dateStyle: "long" })}</p>
          <Title
            title={[`Version ${r.version}`, `Sürüm ${r.version}`]}
            lead={["Find any sentence you ever recorded.", "Kaydettiğiniz her cümleyi bulun."]}
          />
        </div>
        <section>
          <Text variant="heading" as="h2">
            {x(["Search inside transcripts", "Metinlerin içinde arama"])}
          </Text>
          <p className="mt-2">
            {x([
              "Search now covers transcripts next to notes. Choose a result to open the recording at that sentence.",
              "Arama artık notların yanında metinleri de kapsıyor. Bir sonucu seçince kayıt o cümleden açılır.",
            ])}
          </p>
        </section>
        <section>
          <Text variant="heading" as="h2">
            {x(["Upgrade", "Yükseltme"])}
          </Text>
          <p className="mt-2">
            {x([
              "The index is built once in the background. Older versions can still open your files.",
              "Dizin arka planda bir kez oluşturulur. Eski sürümler dosyalarınızı açmaya devam eder.",
            ])}
          </p>
        </section>
        <div>
          <Button>
            <RocketIcon />
            {x(["Update now", "Şimdi güncelle"])}
          </Button>
        </div>
      </Page>
    </SiteFrame>
  )
}
const questions: { q: L; a: L; topic: string }[] = [
  {
    topic: "start",
    q: ["Does it work offline?", "Çevrimdışı çalışır mı?"],
    a: [
      "Yes. Notes, recordings and local models work without a connection.",
      "Evet. Notlar, kayıtlar ve yerel modeller bağlantı olmadan çalışır.",
    ],
  },
  {
    topic: "start",
    q: ["Where are my files?", "Dosyalarım nerede?"],
    a: [
      "In the folder you choose. You can move it at any time.",
      "Seçtiğiniz klasörde. İstediğiniz zaman taşıyabilirsiniz.",
    ],
  },
  {
    topic: "billing",
    q: ["Can I cancel at any time?", "İstediğim zaman iptal edebilir miyim?"],
    a: [
      "Yes. You keep access until the end of the paid month.",
      "Evet. Ödenen ayın sonuna kadar erişiminiz sürer.",
    ],
  },
  {
    topic: "account",
    q: ["How do I reset my password?", "Parolamı nasıl sıfırlarım?"],
    a: [
      "Choose Forgot password on the sign-in page.",
      "Giriş sayfasında Parolanızı mı unuttunuz? seçeneğini kullanın.",
    ],
  },
]
function Questions({ items }: { items: typeof questions }) {
  const x = useText()
  return (
    <>
      <h2 className="sr-only">{x(["Answers", "Yanıtlar"])}</h2>
      <Accordion type="multiple">
        {items.map((i) => (
          <AccordionItem key={i.q[0]} value={i.q[0]}>
            <AccordionTrigger>{x(i.q)}</AccordionTrigger>
            <AccordionContent>{x(i.a)}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  )
}
export function FaqPage() {
  const x = useText()
  const { lower } = useLocale()
  const [query, setQuery] = React.useState("")
  const shown = questions.filter((i) => lower(x(i.q) + x(i.a)).includes(lower(query)))
  return (
    <SiteFrame current="">
      <Page>
        <Title title={["Questions", "Sorular"]} />
        <SearchForm value={query} onValueChange={setQuery} />
        {shown.length ? (
          <Questions items={shown} />
        ) : (
          <EmptyStatePanel
            title={["No answer found", "Yanıt bulunamadı"]}
            description={["Try another word or contact us.", "Başka bir kelime deneyin ya da bize yazın."]}
          />
        )}
      </Page>
    </SiteFrame>
  )
}
export function PricingPage() {
  const x = useText()
  const [chosen, setChosen] = React.useState<string>()
  return (
    <SiteFrame current="pricing">
      <Page wide>
        <Title
          title={["Pricing", "Fiyatlar"]}
          lead={["Personal use is free.", "Kişisel kullanım ücretsizdir."]}
        />
        <PlanTable action={() => ["Choose", "Seç"]} onSelect={setChosen} />
        <p role="status" className="text-sm">
          {chosen && x(["Your app would open the checkout now.", "Uygulamanız şimdi ödeme adımını açardı."])}
        </p>
        <section className="max-w-2xl">
          <Text variant="heading" as="h2" className="mb-2">
            {x(["Billing questions", "Faturalandırma soruları"])}
          </Text>
          <Questions items={questions.filter((q) => q.topic === "billing")} />
        </section>
      </Page>
    </SiteFrame>
  )
}
export function ContactPage() {
  const x = useText()
  const [sent, setSent] = React.useState(false)
  return (
    <SiteFrame current="">
      <Page>
        <Title
          title={["Contact", "İletişim"]}
          lead={["We answer within one working day.", "Bir iş günü içinde yanıtlarız."]}
        />
        {sent ? (
          <p role="status">
            {x(["Message sent. We will reply by email.", "Mesajınız gönderildi. E-postayla yanıtlayacağız."])}
          </p>
        ) : (
          <SchemaForm
            fields={[
              authFields.name,
              authFields.email,
              {
                name: "topic",
                type: "select",
                label: ["Topic", "Konu"],
                placeholder: ["Select", "Seçin"],
                options: [
                  { value: "help", label: ["Help", "Yardım"] },
                  { value: "sales", label: ["Sales", "Satış"] },
                  { value: "security", label: ["Security", "Güvenlik"] },
                ],
              },
              { name: "message", type: "textarea", required: true, label: ["Message", "Mesaj"] },
            ]}
            submitLabel={["Send message", "Mesaj gönder"]}
            onSubmit={async () => {
              await wait(400)
              setSent(true)
            }}
          />
        )}
      </Page>
    </SiteFrame>
  )
}
export function HelpCenterPage() {
  const x = useText()
  const { lower } = useLocale()
  const [query, setQuery] = React.useState("")
  const [topic, setTopic] = React.useState("")
  const topics: [string, L, React.ReactNode][] = [
    ["start", ["Getting started", "Başlarken"], <RocketIcon key="i" />],
    ["account", ["Account", "Hesap"], <SettingsIcon key="i" />],
    ["billing", ["Billing", "Faturalandırma"], <CreditCardIcon key="i" />],
  ]
  const hits = questions
    .filter((i) => query && lower(x(i.q) + x(i.a)).includes(lower(query)))
    .map((i) => ({ id: i.topic, title: x(i.q), excerpt: x(i.a), icon: <SearchIcon /> }))
  return (
    <SiteFrame current="">
      <Page>
        <Title title={["How can we help?", "Nasıl yardımcı olabiliriz?"]} />
        <SearchForm value={query} onValueChange={setQuery} />
        {query ? (
          <SearchResults
            hits={hits}
            query={query}
            onOpen={(id) => {
              setTopic(id)
              setQuery("")
            }}
          />
        ) : (
          <>
            <div className="grid gap-2 sm:grid-cols-3">
              {topics.map(([id, l, icon]) => (
                <Button
                  key={id}
                  variant="outline"
                  className="h-auto justify-start py-3"
                  aria-pressed={topic === id}
                  onClick={() => setTopic(topic === id ? "" : id)}
                >
                  {icon}
                  {x(l)}
                </Button>
              ))}
            </div>
            <Questions items={questions.filter((q) => !topic || q.topic === topic)} />
          </>
        )}
      </Page>
    </SiteFrame>
  )
}
export const pages = {
  "landing-page": LandingPage,
  "documentation-home": DocumentationHomePage,
  "documentation-article": () => <DocumentationArticlePage />,
  "api-reference": ApiReferencePage,
  "component-documentation": ComponentDocumentationPage,
  changelog: ChangelogPage,
  "release-notes": ReleaseNotesPage,
  pricing: PricingPage,
  contact: ContactPage,
  "help-center": HelpCenterPage,
  faq: FaqPage,
}
