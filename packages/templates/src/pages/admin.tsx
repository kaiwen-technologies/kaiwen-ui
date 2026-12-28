"use client"

import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Checkbox,
  cn,
  Progress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import { PropertyGrid } from "@kaiwen-ui/desktop"
import { CheckIcon } from "lucide-react"
import * as React from "react"
import {
  ActivityFeed,
  AuditLog,
  ChartPanel,
  FilterToolbar,
  StatisticsRow,
  type Activity,
  type AuditEntry,
} from "../blocks/data.tsx"
import { SettingsForm } from "../blocks/forms.tsx"
import { initials } from "../blocks/navigation.tsx"
import { DashboardLayout } from "../layouts.tsx"
import { minutesAgo, NOW, people, series, wait } from "../data.ts"
import { useText, type L } from "../text.ts"

const activity: Activity[] = [
  {
    id: "1",
    actor: people[1].name,
    text: ["invited Jonas Weber", "Jonas Weber'i davet etti"],
    at: minutesAgo(22),
  },
  {
    id: "2",
    actor: people[0].name,
    text: ["changed the backup schedule", "yedekleme zamanlamasını değiştirdi"],
    at: minutesAgo(190),
  },
  {
    id: "3",
    actor: people[4].name,
    text: ["created the team Design system", "Design system ekibini oluşturdu"],
    at: minutesAgo(1500),
  },
  {
    id: "4",
    actor: people[2].name,
    text: ["shared Interviews 2025", "Interviews 2025 kümesini paylaştı"],
    at: minutesAgo(3100),
  },
]
const audit: AuditEntry[] = [
  ["user.invite", "jonas@example.com", 22, 1, "ok"],
  ["backup.schedule.update", "workspace", 190, 0, "ok"],
  ["billing.view", "invoices", 400, 3, "denied"],
  ["user.suspend", "priya@example.com", 2900, 0, "ok"],
  ["token.create", "ci", 4400, 5, "ok"],
].map(([action, target, m, p, result], i) => ({
  id: String(i),
  action: String(action),
  target: String(target),
  at: minutesAgo(Number(m)),
  actor: people[Number(p)].name,
  result: result as "ok",
}))
const invoices = [
  ["2026-03", 96],
  ["2026-02", 96],
  ["2026-01", 84],
] as const

export function AdminDashboardPage() {
  const x = useText()
  const { date } = useLocale()
  const users = series(12, 180, 22)
  return (
    <DashboardLayout title={x(["Overview", "Genel bakış"])}>
      <StatisticsRow
        metrics={[
          { id: "u", label: ["Active people", "Etkin kişi"], value: "214", change: 0.06 },
          { id: "s", label: ["Storage", "Depolama"], value: "1.8 TB", change: 0.03, upIsGood: false },
          { id: "r", label: ["Agent runs", "Ajan çalışması"], value: "3,410", change: 0.14 },
          {
            id: "e",
            label: ["Failed sign-ins", "Başarısız giriş"],
            value: "12",
            change: -0.3,
            upIsGood: false,
          },
        ]}
      />
      <ChartPanel
        title={["Active people per week", "Haftalık etkin kişi"]}
        type="line"
        index="week"
        data={users.map((u, i) => ({
          week: date(NOW - (11 - i) * 7 * 864e5, { day: "numeric", month: "short" }),
          users: u,
        }))}
        series={[{ key: "users", label: ["People", "Kişi"] }]}
      />
      <section>
        <Text variant="subheading" as="h2" className="mb-1">
          {x(["Recent changes", "Son değişiklikler"])}
        </Text>
        <ActivityFeed items={activity} now={NOW} />
      </section>
    </DashboardLayout>
  )
}
export function UserDetailPage() {
  const x = useText()
  const { date } = useLocale()
  const p = people[1]
  const [role, setRole] = React.useState("editor")
  const [saved, setSaved] = React.useState(false)
  return (
    <DashboardLayout
      title={
        <span className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{initials(p.name)}</AvatarFallback>
          </Avatar>
          {p.name}
        </span>
      }
      description={p.email}
      actions={<Badge variant="secondary">{x(["Active", "Etkin"])}</Badge>}
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div className="grid content-start gap-8">
          <section>
            <Text variant="subheading" as="h2" className="mb-3">
              {x(["Role and access", "Rol ve erişim"])}
            </Text>
            <SettingsForm
              key={role}
              fields={[
                {
                  name: "role",
                  type: "select",
                  label: ["Role", "Rol"],
                  value: role,
                  options: [
                    { value: "admin", label: ["Admin", "Yönetici"] },
                    { value: "editor", label: ["Editor", "Düzenleyici"] },
                    { value: "viewer", label: ["Viewer", "İzleyici"] },
                  ],
                },
                { name: "billing", type: "switch", label: ["Can see billing", "Faturaları görebilir"] },
              ]}
              onSubmit={async (v) => {
                await wait(300)
                setRole(String(v.role))
                setSaved(true)
              }}
            />
            <p role="status" className="text-success mt-2 text-xs">
              {saved && x(["Saved", "Kaydedildi"])}
            </p>
          </section>
          <section>
            <Text variant="subheading" as="h2" className="mb-1">
              {x(["Activity", "Etkinlik"])}
            </Text>
            <ActivityFeed now={NOW} items={activity.filter((a) => a.actor === p.name)} />
          </section>
        </div>
        <PropertyGrid
          rows={[
            {
              id: "j",
              label: x(["Joined", "Katılım"]),
              value: date(minutesAgo(400_000), { dateStyle: "medium" }),
            },
            { id: "t", label: x(["Team", "Ekip"]), value: "Audio" },
            { id: "2", label: x(["Two-step sign-in", "İki adımlı giriş"]), value: x(["On", "Açık"]) },
          ]}
        />
      </div>
    </DashboardLayout>
  )
}
export function OrganizationSettingsPage() {
  const x = useText()
  const [saved, setSaved] = React.useState(false)
  return (
    <DashboardLayout className="mx-auto max-w-2xl" title={x(["Organization", "Kuruluş"])}>
      <SettingsForm
        fields={[
          { name: "name", required: true, label: ["Name", "Ad"], value: "Northwind Labs" },
          {
            name: "domain",
            label: ["Email domain", "E-posta alan adı"],
            value: "example.com",
            description: [
              "People with this domain can request to join.",
              "Bu alan adındaki kişiler katılma isteği gönderebilir.",
            ],
            validate: (v) =>
              !v || /^[\w-]+(\.[\w-]+)+$/.test(v)
                ? undefined
                : ["Enter a domain such as example.com.", "example.com gibi bir alan adı girin."],
          },
          {
            name: "region",
            type: "select",
            label: ["Data region", "Veri bölgesi"],
            value: "eu",
            options: [
              { value: "eu", label: ["Europe", "Avrupa"] },
              { value: "us", label: ["United States", "ABD"] },
            ],
          },
          {
            name: "2fa",
            type: "switch",
            label: ["Require two-step sign-in", "İki adımlı girişi zorunlu kıl"],
            value: true,
          },
        ]}
        onSubmit={async () => {
          await wait(300)
          setSaved(true)
        }}
      />
      <p role="status" className="text-success text-xs">
        {saved && x(["Saved", "Kaydedildi"])}
      </p>
    </DashboardLayout>
  )
}
export function RolesPage() {
  const x = useText()
  const roles: [string, L][] = [
    ["admin", ["Admin", "Yönetici"]],
    ["editor", ["Editor", "Düzenleyici"]],
    ["viewer", ["Viewer", "İzleyici"]],
  ]
  const rights: [string, L][] = [
    ["read", ["Open files", "Dosyaları açma"]],
    ["write", ["Change files", "Dosyaları değiştirme"]],
    ["agents", ["Run agents", "Ajan çalıştırma"]],
    ["people", ["Manage people", "Kişileri yönetme"]],
    ["billing", ["See billing", "Faturaları görme"]],
  ]
  const initial = [
    "admin.read",
    "admin.write",
    "admin.agents",
    "admin.people",
    "admin.billing",
    "editor.read",
    "editor.write",
    "editor.agents",
    "viewer.read",
  ]
  const [on, setOn] = React.useState(initial)
  const [saved, setSaved] = React.useState(initial)
  const changed = on.length !== saved.length || on.some((o) => !saved.includes(o))
  return (
    <DashboardLayout
      title={x(["Roles and permissions", "Roller ve izinler"])}
      description={x(["Owners always have every permission.", "Sahipler her zaman tüm izinlere sahiptir."])}
      actions={
        <Button size="sm" disabled={!changed} onClick={() => setSaved(on)}>
          {x(["Save changes", "Değişiklikleri kaydet"])}
        </Button>
      }
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{x(["Permission", "İzin"])}</TableHead>
            {roles.map(([r, l]) => (
              <TableHead key={r} className="text-center">
                {x(l)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rights.map(([id, l]) => (
            <TableRow key={id}>
              <TableCell>{x(l)}</TableCell>
              {roles.map(([r, rl]) => {
                const k = `${r}.${id}`
                return (
                  <TableCell key={r} className="text-center">
                    <Checkbox
                      aria-label={`${x(rl)}: ${x(l)}`}
                      checked={on.includes(k)}
                      disabled={r === "admin" && id === "people"}
                      onCheckedChange={(v) => setOn(v ? [...on, k] : on.filter((o) => o !== k))}
                    />
                  </TableCell>
                )
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </DashboardLayout>
  )
}
export function AuditLogsPage() {
  const x = useText()
  const { lower } = useLocale()
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<Record<string, string>>({})
  const shown = audit.filter(
    (a) =>
      lower(`${a.actor} ${a.action} ${a.target}`).includes(lower(query)) &&
      (!filter.result || a.result === filter.result),
  )
  const csv = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          [
            "time,actor,action,target,result",
            ...shown.map((a) =>
              [new Date(a.at).toISOString(), a.actor, a.action, a.target, a.result]
                .map((v) => `"${v.replaceAll('"', '""')}"`)
                .join(","),
            ),
          ].join("\n"),
        ],
        { type: "text/csv" },
      ),
    )
    Object.assign(document.createElement("a"), { href: url, download: "audit.csv" }).click()
    URL.revokeObjectURL(url)
  }
  return (
    <DashboardLayout
      title={x(["Audit log", "Denetim kaydı"])}
      actions={
        <Button size="sm" variant="outline" onClick={csv}>
          {x(["Export CSV", "CSV dışa aktar"])}
        </Button>
      }
    >
      <FilterToolbar
        query={query}
        onQueryChange={setQuery}
        value={filter}
        onValueChange={setFilter}
        filters={[
          {
            id: "result",
            label: ["Result", "Sonuç"],
            options: [
              { value: "ok", label: ["Allowed", "İzin verildi"] },
              { value: "denied", label: ["Denied", "Reddedildi"] },
            ],
          },
        ]}
      />
      <AuditLog entries={shown} />
    </DashboardLayout>
  )
}
export function ActivityHistoryPage() {
  const x = useText()
  const [filter, setFilter] = React.useState<Record<string, string>>({})
  const [query, setQuery] = React.useState("")
  const { lower } = useLocale()
  return (
    <DashboardLayout title={x(["Activity", "Etkinlik"])}>
      <FilterToolbar
        query={query}
        onQueryChange={setQuery}
        value={filter}
        onValueChange={setFilter}
        filters={[
          {
            id: "actor",
            label: ["Person", "Kişi"],
            options: [...new Set(activity.map((a) => a.actor))].map((v) => ({ value: v, label: v })),
          },
        ]}
      />
      <ActivityFeed
        now={NOW}
        items={activity.filter(
          (a) =>
            (!filter.actor || a.actor === filter.actor) && lower(a.actor + x(a.text)).includes(lower(query)),
        )}
      />
    </DashboardLayout>
  )
}
export function BillingPage() {
  const x = useText()
  const { currency, date } = useLocale()
  const [email, setEmail] = React.useState("billing@example.com")
  return (
    <DashboardLayout title={x(["Billing", "Faturalandırma"])}>
      <StatisticsRow
        className="lg:grid-cols-3"
        metrics={[
          { id: "n", label: ["Next payment", "Sonraki ödeme"], value: currency(96, "USD") },
          {
            id: "d",
            label: ["On", "Tarih"],
            value: date(Date.UTC(2026, 3, 1), { day: "numeric", month: "long" }),
          },
          { id: "s", label: ["Seats", "Koltuk"], value: "8" },
        ]}
      />
      <section>
        <Text variant="subheading" as="h2" className="mb-2">
          {x(["Invoices", "Faturalar"])}
        </Text>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{x(["Month", "Ay"])}</TableHead>
              <TableHead className="text-end">{x(["Amount", "Tutar"])}</TableHead>
              <TableHead>{x(["Status", "Durum"])}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map(([m, a]) => (
              <TableRow key={m}>
                <TableCell>{date(new Date(`${m}-02`), { month: "long", year: "numeric" })}</TableCell>
                <TableCell className="text-end tabular-nums">{currency(a, "USD")}</TableCell>
                <TableCell>
                  <Badge variant="outline">{x(["Paid", "Ödendi"])}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <section className="max-w-md">
        <Text variant="subheading" as="h2" className="mb-2">
          {x(["Send invoices to", "Faturaların gönderileceği adres"])}
        </Text>
        <SettingsForm
          fields={[
            { name: "email", type: "email", required: true, label: ["Email", "E-posta"], value: email },
          ]}
          onSubmit={(v) => setEmail(String(v.email))}
        />
      </section>
    </DashboardLayout>
  )
}
export const plans: { id: string; name: L; price: number; features: L[] }[] = [
  {
    id: "free",
    name: ["Personal", "Kişisel"],
    price: 0,
    features: [
      ["One device", "Tek cihaz"],
      ["Local models", "Yerel modeller"],
    ],
  },
  {
    id: "team",
    name: ["Team", "Ekip"],
    price: 12,
    features: [
      ["Shared workspaces", "Paylaşılan çalışma alanları"],
      ["Audit log, 90 days", "Denetim kaydı, 90 gün"],
      ["Agent approvals", "Ajan onayları"],
    ],
  },
  {
    id: "org",
    name: ["Organization", "Kuruluş"],
    price: 24,
    features: [
      ["Single sign-on", "Tek oturum açma"],
      ["Data region choice", "Veri bölgesi seçimi"],
      ["Audit log, 2 years", "Denetim kaydı, 2 yıl"],
    ],
  },
]
/** Plan columns separated by lines. Shared by subscription management and public pricing. */
export function PlanTable({
  current,
  action,
  onSelect,
}: {
  current?: string
  action: (id: string) => L
  onSelect: (id: string) => void
}) {
  const x = useText()
  const { currency } = useLocale()
  return (
    <div className="divide-border grid divide-y rounded-lg border md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
      {plans.map((p) => (
        <section key={p.id} className={cn("flex flex-col p-5", p.id === current && "bg-surface-selected")}>
          <Text variant="subheading" as="h2">
            {x(p.name)}
          </Text>
          <p className="mt-1 text-2xl font-medium tabular-nums">
            {currency(p.price, "USD", { maximumFractionDigits: 0 })}
            <span className="text-muted-foreground text-xs font-normal">
              {" "}
              {x(["per person, monthly", "kişi başı, aylık"])}
            </span>
          </p>
          <ul className="my-4 grid flex-1 content-start gap-1.5 text-sm">
            {p.features.map((f) => (
              <li key={f[0]} className="flex gap-2">
                <CheckIcon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                {x(f)}
              </li>
            ))}
          </ul>
          <Button
            variant={p.id === "team" ? "default" : "outline"}
            disabled={p.id === current}
            onClick={() => onSelect(p.id)}
          >
            {x(p.id === current ? ["Current plan", "Geçerli plan"] : action(p.id))}
            <span className="sr-only">: {x(p.name)}</span>
          </Button>
        </section>
      ))}
    </div>
  )
}
export function SubscriptionPage() {
  const x = useText()
  const [plan, setPlan] = React.useState("team")
  const [next, setNext] = React.useState<string>()
  const nameOf = (id: string) => x(plans.find((p) => p.id === id)!.name)
  return (
    <DashboardLayout title={x(["Subscription", "Abonelik"])}>
      <PlanTable current={plan} action={() => ["Switch", "Geç"]} onSelect={setNext} />
      {next && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border p-4 text-sm">
          <p className="flex-1">
            {x([
              `Switch to ${nameOf(next)}? The change starts with the next invoice.`,
              `${nameOf(next)} planına geçilsin mi? Değişiklik sonraki faturayla başlar.`,
            ])}
          </p>
          <Button
            size="sm"
            onClick={() => {
              setPlan(next)
              setNext(undefined)
            }}
          >
            {x(["Confirm", "Onayla"])}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setNext(undefined)}>
            {x(["Keep current", "Vazgeç"])}
          </Button>
        </div>
      )}
    </DashboardLayout>
  )
}
export function UsageLimitsPage() {
  const x = useText()
  const { number, percent } = useLocale()
  const rows: { id: string; label: L; used: number; max: number }[] = [
    { id: "t", label: ["Tokens", "Token"], used: 7_600_000, max: 10_000_000 },
    { id: "m", label: ["Transcription minutes", "Yazıya dökme dakikası"], used: 1840, max: 2000 },
    { id: "s", label: ["Storage, GB", "Depolama, GB"], used: 210, max: 1000 },
  ]
  const [saved, setSaved] = React.useState(false)
  return (
    <DashboardLayout title={x(["Usage limits", "Kullanım sınırları"])}>
      <ul className="grid gap-5">
        {rows.map((r) => (
          <li key={r.id}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span>{x(r.label)}</span>
              <span className={cn("tabular-nums", r.used / r.max > 0.9 && "text-destructive")}>
                {number(r.used)} / {number(r.max)} · {percent(r.used / r.max)}
              </span>
            </div>
            <Progress aria-label={x(r.label)} value={(r.used / r.max) * 100} />
          </li>
        ))}
      </ul>
      <section className="max-w-md">
        <Text variant="subheading" as="h2" className="mb-3">
          {x(["When a limit is reached", "Sınıra ulaşıldığında"])}
        </Text>
        <SettingsForm
          fields={[
            {
              name: "action",
              type: "select",
              label: ["Do this", "Yapılacak"],
              value: "stop",
              options: [
                { value: "stop", label: ["Pause agents", "Ajanları duraklat"] },
                { value: "notify", label: ["Only notify admins", "Yalnızca yöneticilere bildir"] },
              ],
            },
            {
              name: "warn",
              type: "number",
              label: ["Warn at, percent", "Uyarı eşiği, yüzde"],
              value: "80",
              validate: (v) =>
                +v >= 1 && +v <= 100
                  ? undefined
                  : ["Enter a number from 1 to 100.", "1 ile 100 arasında bir sayı girin."],
            },
          ]}
          onSubmit={() => setSaved(true)}
        />
        <p role="status" className="text-success mt-2 text-xs">
          {saved && x(["Saved", "Kaydedildi"])}
        </p>
      </section>
    </DashboardLayout>
  )
}
export const pages = {
  "admin-dashboard": AdminDashboardPage,
  "user-detail": UserDetailPage,
  "organization-settings": OrganizationSettingsPage,
  "roles-and-permissions": RolesPage,
  "audit-logs": AuditLogsPage,
  billing: BillingPage,
  "subscription-management": SubscriptionPage,
  "usage-limits": UsageLimitsPage,
  "activity-history": ActivityHistoryPage,
}
