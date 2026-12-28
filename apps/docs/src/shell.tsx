import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  IconButton,
  KaiwenLogo,
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  useTheme,
} from "@kaiwen-ui/web"
import { useLocale, useText, type L } from "@kaiwen-ui/core"
import {
  CommandPalette,
  Shortcut,
  SidebarItem,
  SidebarSection,
  type PaletteCommand,
} from "@kaiwen-ui/desktop"
import { foundations } from "@kaiwen-ui/examples"
import type { Density, ThemeModePreference } from "@kaiwen-ui/tokens"
import { MenuIcon, SearchIcon, Settings2Icon, XIcon } from "lucide-react"
import * as React from "react"
import { catalog, guides, pathOf, templates } from "./catalog.ts"
import { href, navigate } from "./router.ts"

const modes: [ThemeModePreference, L][] = [
  ["light", ["Light", "Açık"]],
  ["dark", ["Dark", "Koyu"]],
  ["system", ["System", "Sistem"]],
]
const densities: [Density, L][] = [
  ["compact", ["Compact", "Sıkışık"]],
  ["comfortable", ["Comfortable", "Rahat"]],
  ["touch", ["Touch", "Dokunmatik"]],
]
const locales = [
  ["en", "English"],
  ["tr", "Türkçe"],
  ["ar", "العربية"],
]

function Navigation({ path }: { path: string }) {
  const x = useText()
  const item = (to: string, label: string) => (
    <SidebarItem key={to} href={href(to)} active={path === to}>
      {label}
    </SidebarItem>
  )
  return (
    <nav aria-label={x(["Documentation", "Belgeler"])} className="px-2 pb-6">
      <div className="flex flex-col gap-0.5 py-2">
        {item("/studio", x(["Theme Studio", "Tema Stüdyosu"]))}
        {item("/performance", x(["Performance Lab", "Performans Laboratuvarı"]))}
        {item("/templates", x(["Templates", "Şablonlar"]))}
        {item("/components", x(["All components", "Tüm bileşenler"]))}
        {item("/api", x(["API reference", "API başvurusu"]))}
      </div>
      <SidebarSection title={x(["Guides", "Kılavuzlar"])}>
        {guides.map((g) => item(`/docs/${g.id}`, x(g.title)))}
      </SidebarSection>
      <SidebarSection title={x(["Foundations", "Temeller"])}>
        {foundations.map((f) => item(`/foundations/${f.id}`, x(f.title)))}
      </SidebarSection>
      {catalog.map((g) => {
        const open = g.items.some((i) => pathOf(i) === path)
        // The key reopens the section when a search result leads into it.
        return (
          <SidebarSection key={`${g.id}${open}`} title={x(g.title)} defaultOpen={open}>
            {g.items.map((i) => item(pathOf(i), i.name))}
          </SidebarSection>
        )
      })}
    </nav>
  )
}
const Brand = () => (
  <a
    href={href("/")}
    className="focus-visible:ring-ring flex items-center gap-2 rounded-sm px-1.5 font-semibold outline-none focus-visible:ring-2"
  >
    <KaiwenLogo aria-hidden className="h-4.5" />
    Kaiwen UI
  </a>
)
function DisplayMenu() {
  const x = useText()
  const theme = useTheme()
  const { locale, setLocale } = useLocale()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={x(["Display settings", "Görünüm ayarları"])}>
          <Settings2Icon />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>{x(["Theme", "Tema"])}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={theme.mode}
          onValueChange={(v) => theme.setMode(v as ThemeModePreference)}
        >
          {modes.map(([id, l]) => (
            <DropdownMenuRadioItem key={id} value={id}>
              {x(l)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuLabel>{x(["Density", "Yoğunluk"])}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme.density} onValueChange={(v) => theme.setDensity(v as Density)}>
          {densities.map(([id, l]) => (
            <DropdownMenuRadioItem key={id} value={id}>
              {x(l)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuLabel>{x(["Language", "Dil"])}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={locale} onValueChange={setLocale}>
          {locales.map(([id, l]) => (
            <DropdownMenuRadioItem key={id} value={id}>
              {l}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
/** The GitHub mark from Octicons (MIT). Lucide has no brand icons. */
const GitHubIcon = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
  </svg>
)
export function Shell({ path, children }: { path: string; children: React.ReactNode }) {
  const x = useText()
  const [search, setSearch] = React.useState(false)
  const [menu, setMenu] = React.useState(false)
  const main = React.useRef<HTMLElement>(null)
  const [last, setLast] = React.useState(path)
  if (last !== path) {
    setLast(path)
    setMenu(false)
  }
  React.useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [path])
  const commands = React.useMemo<PaletteCommand[]>(() => {
    const to = (id: string, label: string, group: string, keywords: string[] = []): PaletteCommand => ({
      id,
      label,
      group,
      keywords,
      run: () => navigate(id),
    })
    return [
      ...guides.map((g) => to(`/docs/${g.id}`, x(g.title), x(["Guides", "Kılavuzlar"]))),
      ...foundations.map((f) => to(`/foundations/${f.id}`, x(f.title), x(["Foundations", "Temeller"]))),
      to("/studio", x(["Theme Studio", "Tema Stüdyosu"]), x(["Tools", "Araçlar"])),
      to("/performance", x(["Performance Lab", "Performans Laboratuvarı"]), x(["Tools", "Araçlar"])),
      ...catalog.flatMap((g) => g.items.map((i) => to(pathOf(i), i.name, x(g.title), [i.id, ...i.exports]))),
      ...templates.map((i) =>
        to(pathOf(i), x([i.name, i.titleTr ?? i.name]), x(["Templates", "Şablonlar"]), [i.id]),
      ),
    ]
  }, [x])
  const wide = path === "/studio" || path === "/"
  const at = (...areas: string[]) => areas.some((a) => path.startsWith(a))
  const sections: [string, string, boolean][] = [
    ["/docs/getting-started", x(["Docs", "Belgeler"]), at("/docs", "/foundations", "/api")],
    ["/components", x(["Components", "Bileşenler"]), at("/components")],
    ["/templates", x(["Templates", "Şablonlar"]), at("/templates")],
    ["/studio", x(["Theme Studio", "Tema Stüdyosu"]), at("/studio")],
  ]
  return (
    <div className="bg-background text-foreground flex h-full flex-col text-sm">
      <a
        href="#content"
        className="bg-background focus-visible:ring-ring sr-only z-50 rounded-md px-3 py-1.5 focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus-visible:ring-2"
      >
        {x(["Skip to content", "İçeriğe geç"])}
      </a>
      <header className="bg-toolbar flex h-[calc(var(--k-control-sm)+0.875rem)] shrink-0 items-center gap-2 border-b px-2">
        <IconButton
          label={x(["Open navigation", "Gezinmeyi aç"])}
          className={path === "/studio" ? "" : "md:hidden"}
          onClick={() => setMenu(true)}
        >
          <MenuIcon />
        </IconButton>
        <Brand />
        <nav aria-label={x(["Main sections", "Ana bölümler"])} className="ms-3 hidden gap-0.5 md:flex">
          {sections.map(([to, label, active]) => (
            <Button
              key={to}
              asChild
              variant="ghost"
              size="sm"
              className="aria-[current]:text-foreground text-muted-foreground"
            >
              <a href={href(to)} aria-current={active ? "true" : undefined}>
                {label}
              </a>
            </Button>
          ))}
        </nav>
        <Button
          variant="outline"
          size="sm"
          className="text-muted-foreground ms-auto w-9 justify-start px-2 font-normal sm:w-64"
          onClick={() => setSearch(true)}
          aria-label={x(["Search the documentation", "Belgelerde ara"])}
        >
          <SearchIcon />
          <span className="hidden flex-1 text-start sm:inline">{x(["Search", "Ara"])}</span>
          <Shortcut keys="mod+k" className="hidden sm:inline-flex" />
        </Button>
        <Button asChild variant="ghost" size="icon-sm" className="text-muted-foreground">
          <a href="https://github.com/kaiwen-technologies/kaiwen-ui" aria-label="GitHub" title="GitHub">
            <GitHubIcon />
          </a>
        </Button>
        <DisplayMenu />
      </header>
      <div className="flex min-h-0 flex-1">
        {!wide && (
          <aside className="bg-sidebar hidden w-60 shrink-0 overflow-y-auto border-e md:block">
            <Navigation path={path} />
          </aside>
        )}
        <main
          ref={main}
          id="content"
          tabIndex={0}
          className="focus-visible:ring-ring relative min-w-0 flex-1 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset"
        >
          {children}
        </main>
      </div>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="bg-sidebar w-72 gap-0 p-0"
          aria-describedby={undefined}
        >
          <div className="flex h-[calc(var(--k-control-sm)+0.875rem)] shrink-0 items-center justify-between border-b px-2">
            <SheetTitle className="sr-only">{x(["Navigation", "Gezinme"])}</SheetTitle>
            <Brand />
            <SheetClose asChild>
              <IconButton label={x(["Close navigation", "Gezinmeyi kapat"])}>
                <XIcon />
              </IconButton>
            </SheetClose>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Navigation path={path} />
          </div>
        </SheetContent>
      </Sheet>
      <CommandPalette
        commands={commands}
        open={search}
        onOpenChange={setSearch}
        shortcut="mod+k"
        placeholder={x(["Search components, templates and guides", "Bileşen, şablon ve kılavuz ara"])}
      />
    </div>
  )
}
