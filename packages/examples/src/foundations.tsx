import { Badge, Button, Input, Text, ThemeScope, useTheme } from "@kaiwen-ui/web"
import { useText } from "@kaiwen-ui/core"
import {
  contrastReport,
  densities,
  fontSizes,
  iconSizes,
  spacing,
  toHex,
  type ColorToken,
  type Density,
} from "@kaiwen-ui/tokens"
import {
  ArchiveIcon,
  BellIcon,
  CalendarIcon,
  FileTextIcon,
  FolderIcon,
  MicIcon,
  SearchIcon,
  SettingsIcon,
} from "lucide-react"
import * as React from "react"

const groups: [en: string, tr: string, match: RegExp][] = [
  [
    "Surfaces",
    "Yüzeyler",
    /^(background|surface|toolbar|panel|overlay|card$|popover$|muted$|accent$|secondary$)/,
  ],
  ["Text", "Metin", /foreground$/],
  ["Actions and status", "Eylem ve durum", /^(primary|brand|destructive|success|warning|info|link)$/],
  ["Borders and focus", "Kenarlık ve odak", /^(border|input|ring|separator)/],
  ["Sidebar", "Kenar çubuğu", /^sidebar/],
  ["Editor and data", "Düzenleyici ve veri", /./],
]
export function Colors() {
  const x = useText()
  const { resolved } = useTheme()
  const seen = new Set<string>()
  const report = contrastReport(resolved)
  return (
    <div className="grid gap-8">
      {groups.map(([en, tr, match]) => {
        const tokens = (Object.keys(resolved.colors) as ColorToken[]).filter(
          (t) => !seen.has(t) && match.test(t),
        )
        tokens.forEach((t) => seen.add(t))
        if (!tokens.length) return null
        return (
          <section key={en}>
            <Text variant="subheading" as="h2">
              {x([en, tr])}
            </Text>
            <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-x-4 gap-y-2">
              {tokens.map((t) => (
                <li key={t} className="flex items-center gap-2.5 text-xs">
                  <span className="size-8 shrink-0 rounded-md border" style={{ background: `var(--${t})` }} />
                  <span className="min-w-0">
                    <span className="block truncate font-mono">{t}</span>
                    <span className="text-muted-foreground font-mono">{toHex(resolved.colors[t])}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <section>
        <Text variant="subheading" as="h2">
          {x(["Contrast", "Kontrast"])}
        </Text>
        <ul className="mt-3 divide-y border-y">
          {report.map((r) => (
            <li key={r.foreground + r.background} className="flex items-center gap-3 py-1.5 text-xs">
              <span className="min-w-0 flex-1 truncate font-mono">
                {r.foreground} / {r.background}
              </span>
              <span className="tabular-nums">{r.ratio.toFixed(2)}:1</span>
              <Badge variant={r.passes ? "outline" : "destructive"}>
                {r.passes ? x(["Passes", "Geçiyor"]) : x(["Too low", "Düşük"])}
              </Badge>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
export function Typography() {
  const x = useText()
  const { resolved } = useTheme()
  return (
    <div className="grid gap-8">
      <ul className="divide-y border-y">
        {(Object.keys(fontSizes) as (keyof typeof fontSizes)[]).toReversed().map((k) => (
          <li key={k} className="flex items-baseline gap-4 py-2.5">
            <span className="text-muted-foreground w-24 shrink-0 font-mono text-xs">
              text-{k} {resolved.fontSizes[k]}px
            </span>
            <span className="min-w-0 truncate" style={{ fontSize: `var(--k-text-${k})` }}>
              {x(["Every note keeps its history", "Her notun geçmişi saklanır: ğüşıöç İ"])}
            </span>
          </li>
        ))}
      </ul>
      <div className="grid gap-3">
        {(
          [
            [400, "Regular", "Normal"],
            [500, "Medium", "Orta"],
            [600, "Semibold", "Yarı kalın"],
          ] as const
        ).map(([w, en, tr]) => (
          <p key={w} className="text-lg" style={{ fontWeight: w }}>
            {x([en, tr])} {w}
          </p>
        ))}
        <p className="font-mono text-sm">const density = &quot;compact&quot; // 0O 1lI</p>
      </div>
      <p className="text-md max-w-[70ch] leading-(--k-leading-content)">
        {x([
          "Reading text uses a wider line height and stops at about seventy characters per line. Interface text stays at the smaller sizes with a tighter line height.",
          "Okuma metni daha geniş satır aralığı kullanır ve satır başına yaklaşık yetmiş karakterde durur. Arayüz metni küçük boyutlarda ve daha dar satır aralığında kalır.",
        ])}
      </p>
    </div>
  )
}
export function Icons() {
  const x = useText()
  const { resolved } = useTheme()
  const icons = [
    FileTextIcon,
    FolderIcon,
    SearchIcon,
    SettingsIcon,
    CalendarIcon,
    BellIcon,
    MicIcon,
    ArchiveIcon,
  ]
  return (
    <div className="grid gap-8">
      <ul className="divide-y border-y">
        {(Object.keys(iconSizes) as (keyof typeof iconSizes)[]).map((k) => (
          <li key={k} className="flex h-12 items-center gap-4">
            <span className="text-muted-foreground w-32 font-mono text-xs">
              {k} {resolved.icons[k]}px
            </span>
            {icons.map((Icon, i) => (
              <Icon key={i} aria-hidden style={{ width: resolved.icons[k], height: resolved.icons[k] }} />
            ))}
          </li>
        ))}
      </ul>
      <p className="text-sm">
        {x([
          `Stroke width is ${resolved.iconStroke} at every size, set by the theme.`,
          `Çizgi kalınlığı her boyutta ${resolved.iconStroke}; temadan gelir.`,
        ])}
      </p>
    </div>
  )
}
export function Spacing() {
  const { resolved } = useTheme()
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <ul className="grid content-start gap-2">
        {spacing.filter(Boolean).map((v) => (
          <li key={v} className="flex items-center gap-3 text-xs">
            <span className="w-10 font-mono tabular-nums">{v}px</span>
            <span className="bg-foreground/70 h-3" style={{ width: v * (resolved.spacingUnit / 4) }} />
          </li>
        ))}
      </ul>
      <ul className="grid content-start gap-3">
        {Object.entries(resolved.radii).map(([k, v]) => (
          <li key={k} className="flex items-center gap-3 text-xs">
            <span className="border-foreground/60 size-12 border" style={{ borderRadius: v }} />
            <span className="font-mono">
              radius-{k} {v}px
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
export function DensityScale() {
  const x = useText()
  return (
    <div className="grid gap-8">
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(densities) as Density[]).map((d) => (
          <ThemeScope key={d} density={d} className="grid content-start gap-3 rounded-lg border p-4">
            <Text variant="subheading" as="h2">
              {x(
                d === "compact"
                  ? ["Compact", "Sıkışık"]
                  : d === "comfortable"
                    ? ["Comfortable", "Rahat"]
                    : ["Touch", "Dokunmatik"],
              )}
            </Text>
            <Input aria-label={x(["Name", "Ad"])} defaultValue="Atlas" />
            <Button>{x(["Save", "Kaydet"])}</Button>
          </ThemeScope>
        ))}
      </div>
      <div
        className="overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label={x(["Sizes per density", "Yoğunluğa göre boyutlar"])}
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-start">
              <th className="py-1.5 text-start font-medium">{x(["Token", "Belirteç"])}</th>
              {Object.keys(densities).map((d) => (
                <th key={d} className="text-end font-medium">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(Object.keys(densities.compact) as (keyof typeof densities.compact)[]).map((k) => (
              <tr key={k} className="border-b">
                <td className="py-1.5 font-mono text-xs">{k}</td>
                {(Object.keys(densities) as Density[]).map((d) => (
                  <td key={d} className="text-end tabular-nums">
                    {densities[d][k]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
export function Motion() {
  const x = useText()
  const { resolved, resolvedMotion } = useTheme()
  const [on, setOn] = React.useState(false)
  return (
    <div className="grid gap-4">
      <Button variant="outline" className="justify-self-start" onClick={() => setOn(!on)}>
        {x(["Play", "Oynat"])}
      </Button>
      <ul className="grid gap-2">
        {Object.entries(resolved.durations).map(([k, v]) => (
          <li key={k} className="flex items-center gap-3 text-xs">
            <span className="w-32 font-mono">
              {k} {v}ms
            </span>
            <span className="bg-muted relative h-4 flex-1 rounded-sm">
              <span
                className="bg-foreground absolute inset-y-0 w-4 rounded-sm"
                style={{
                  insetInlineStart: on ? "calc(100% - 1rem)" : 0,
                  transition: `inset-inline-start ${v}ms ${resolved.easing}`,
                }}
              />
            </span>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground text-sm">
        {resolvedMotion === "full"
          ? x(["Reduced motion sets every duration to zero.", "Azaltılmış hareket tüm süreleri sıfırlar."])
          : x([
              "Motion is reduced, so changes are immediate.",
              "Hareket azaltılmış; değişiklikler anında olur.",
            ])}
      </p>
    </div>
  )
}
export const foundations = [
  {
    id: "colors",
    title: ["Colors", "Renkler"],
    description: ["Semantic tokens of the active theme.", "Etkin temanın anlamsal belirteçleri."],
    Component: Colors,
  },
  {
    id: "typography",
    title: ["Typography", "Tipografi"],
    description: ["Sizes, weights and reading text.", "Boyutlar, ağırlıklar ve okuma metni."],
    Component: Typography,
  },
  {
    id: "icons",
    title: ["Icons", "Simgeler"],
    description: [
      "Lucide icons at the theme's sizes and stroke.",
      "Temanın boyut ve çizgisiyle Lucide simgeleri.",
    ],
    Component: Icons,
  },
  {
    id: "spacing",
    title: ["Spacing and radius", "Boşluk ve köşe"],
    description: ["A 4px scale with small corners.", "4 piksellik ölçek ve küçük köşeler."],
    Component: Spacing,
  },
  {
    id: "density",
    title: ["Density", "Yoğunluk"],
    description: ["One component set at three sizes.", "Aynı bileşenler, üç boyutta."],
    Component: DensityScale,
  },
  {
    id: "motion",
    title: ["Motion", "Hareket"],
    description: [
      "Short transitions that follow the user's preference.",
      "Kullanıcı tercihine uyan kısa geçişler.",
    ],
    Component: Motion,
  },
] as const satisfies readonly {
  id: string
  title: readonly [string, string]
  description: readonly [string, string]
  Component: React.ComponentType
}[]
