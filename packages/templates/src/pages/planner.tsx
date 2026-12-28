"use client"

import { Badge, Button, Checkbox, cn, IconButton, Input, Progress, Text } from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import { ChevronLeftIcon, ChevronRightIcon, FlameIcon, PlusIcon, Trash2Icon } from "lucide-react"
import * as React from "react"
import { ActivityFeed, ChartPanel, EmptyStatePanel, FilterToolbar, StatisticsRow } from "../blocks/data.tsx"
import { DashboardLayout } from "../layouts.tsx"
import { minutesAgo, NOW, series } from "../data.ts"
import { useText, type L } from "../text.ts"

export interface Task {
  id: string
  title: string
  status: string
  due?: number
  tag?: string
}
const DAY = 864e5
const seed: [L, string, number | undefined, string][] = [
  [["Write release notes", "Sürüm notlarını yaz"], "doing", 0, "release"],
  [["Check Turkish strings", "Türkçe metinleri kontrol et"], "todo", 1, "locale"],
  [["Record demo audio", "Demo sesini kaydet"], "todo", 3, "audio"],
  [["Fix panel resize on touch", "Dokunmatik panel boyutlandırmayı düzelt"], "review", 0, "desktop"],
  [["Update licenses", "Lisansları güncelle"], "done", -1, "release"],
  [["Plan the next sprint", "Sonraki sprinti planla"], "todo", undefined, "team"],
]
function useTasks() {
  const x = useText()
  const [tasks, setTasks] = React.useState<Task[]>(() =>
    seed.map(([title, status, due, tag], i) => ({
      id: `t${i}`,
      title: x(title),
      status,
      tag,
      due: due === undefined ? undefined : NOW + due * DAY,
    })),
  )
  const n = React.useRef(0)
  return {
    tasks,
    setTasks,
    add: (title: string, status = "todo") =>
      setTasks((l) => [...l, { id: `n${n.current++}`, title, status }]),
    patch: (id: string, p: Partial<Task>) =>
      setTasks((l) => l.map((t) => (t.id === id ? { ...t, ...p } : t))),
    remove: (id: string) => setTasks((l) => l.filter((t) => t.id !== id)),
  }
}
function AddTask({ onAdd, label }: { onAdd: (title: string) => void; label: string }) {
  const [value, setValue] = React.useState("")
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim()) {
          onAdd(value.trim())
          setValue("")
        }
      }}
    >
      <Input
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <IconButton type="submit" variant="outline" label={label} disabled={!value.trim()}>
        <PlusIcon />
      </IconButton>
    </form>
  )
}
export function TaskList({
  tasks,
  onChange,
  onRemove,
}: {
  tasks: Task[]
  onChange: (id: string, patch: Partial<Task>) => void
  onRemove?: (id: string) => void
}) {
  const x = useText()
  const { relativeTime } = useLocale()
  const id = React.useId()
  return (
    <ul className="divide-separator divide-y border-y">
      {tasks.map((t) => (
        <li key={t.id} className="flex items-center gap-3 py-2">
          <Checkbox
            id={id + t.id}
            checked={t.status === "done"}
            onCheckedChange={(on) => onChange(t.id, { status: on ? "done" : "todo" })}
          />
          <label
            htmlFor={id + t.id}
            className={cn(
              "min-w-0 flex-1 truncate",
              t.status === "done" && "text-muted-foreground line-through",
            )}
          >
            {t.title}
          </label>
          {t.tag && <Badge variant="outline">{t.tag}</Badge>}
          {t.due !== undefined && t.status !== "done" && (
            <span className={cn("text-muted-foreground text-xs", t.due < NOW && "text-destructive")}>
              {t.due === NOW ? x(["Today", "Bugün"]) : relativeTime(t.due, NOW)}
            </span>
          )}
          {onRemove && (
            <IconButton
              size="xs"
              label={x([`Delete ${t.title}`, `Sil: ${t.title}`])}
              onClick={() => onRemove(t.id)}
            >
              <Trash2Icon />
            </IconButton>
          )}
        </li>
      ))}
    </ul>
  )
}
export function TaskManagerPage() {
  const x = useText()
  const { lower } = useLocale()
  const t = useTasks()
  const [query, setQuery] = React.useState("")
  const [filter, setFilter] = React.useState<Record<string, string>>({})
  const shown = t.tasks.filter(
    (i) => lower(i.title).includes(lower(query)) && (!filter.tag || i.tag === filter.tag),
  )
  const groups: [L, Task[]][] = [
    [
      ["Today and overdue", "Bugün ve geciken"],
      shown.filter((i) => i.status !== "done" && i.due !== undefined && i.due <= NOW),
    ],
    [["Later", "Sonra"], shown.filter((i) => i.status !== "done" && (i.due === undefined || i.due > NOW))],
    [["Done", "Biten"], shown.filter((i) => i.status === "done")],
  ]
  return (
    <DashboardLayout title={x(["Tasks", "Görevler"])}>
      <AddTask label={x(["Add a task", "Görev ekle"])} onAdd={t.add} />
      <FilterToolbar
        query={query}
        onQueryChange={setQuery}
        value={filter}
        onValueChange={setFilter}
        filters={[
          {
            id: "tag",
            label: ["Tag", "Etiket"],
            options: [...new Set(t.tasks.flatMap((i) => i.tag ?? []))].map((v) => ({ value: v, label: v })),
          },
        ]}
      />
      {groups
        .filter(([, l]) => l.length)
        .map(([title, list]) => (
          <section key={title[0]}>
            <Text variant="subheading" as="h2" className="mb-1">
              {x(title)}
            </Text>
            <TaskList tasks={list} onChange={t.patch} onRemove={t.remove} />
          </section>
        ))}
      {!shown.length && <EmptyStatePanel title={["No tasks here", "Burada görev yok"]} />}
    </DashboardLayout>
  )
}
export function ChecklistPage() {
  const x = useText()
  const { percent } = useLocale()
  const t = useTasks()
  const done = t.tasks.filter((i) => i.status === "done").length
  return (
    <DashboardLayout
      title={x(["Release checklist", "Sürüm kontrol listesi"])}
      description={x([
        "Everything must be checked before publishing.",
        "Yayımlamadan önce hepsi işaretlenmeli.",
      ])}
      actions={
        <Button
          size="sm"
          variant="outline"
          disabled={!done}
          onClick={() => t.setTasks((l) => l.map((i) => ({ ...i, status: "todo" })))}
        >
          {x(["Uncheck all", "İşaretleri kaldır"])}
        </Button>
      }
    >
      <div className="flex items-center gap-3">
        <Progress
          aria-label={x(["Progress", "İlerleme"])}
          value={t.tasks.length ? (done / t.tasks.length) * 100 : 0}
          className="flex-1"
        />
        <span className="text-xs tabular-nums">{percent(t.tasks.length ? done / t.tasks.length : 0)}</span>
      </div>
      <TaskList
        tasks={t.tasks.map(({ due: _due, tag: _tag, ...i }) => i)}
        onChange={t.patch}
        onRemove={t.remove}
      />
      <AddTask label={x(["Add an item", "Madde ekle"])} onAdd={t.add} />
    </DashboardLayout>
  )
}
/** Cards move by dragging, with Alt+arrow keys, or with the buttons on each card. */
export function KanbanPage() {
  const x = useText()
  const t = useTasks()
  const [drag, setDrag] = React.useState<string>()
  const [over, setOver] = React.useState<string>()
  const [notice, setNotice] = React.useState("")
  const columns: { id: string; label: L }[] = [
    { id: "todo", label: ["To do", "Yapılacak"] },
    { id: "doing", label: ["In progress", "Sürüyor"] },
    { id: "review", label: ["In review", "İncelemede"] },
    { id: "done", label: ["Done", "Bitti"] },
  ]
  const move = (task: Task, by: number) => {
    const next = columns[columns.findIndex((c) => c.id === task.status) + by]
    if (next) {
      t.patch(task.id, { status: next.id })
      setNotice(
        x([`${task.title} moved to ${next.label[0]}`, `${task.title}, ${next.label[1]} sütununa taşındı`]),
      )
    }
  }
  return (
    <DashboardLayout title={x(["Board", "Pano"])}>
      <span role="status" className="sr-only">
        {notice}
      </span>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {columns.map((c, ci) => {
          const list = t.tasks.filter((i) => i.status === c.id)
          return (
            <section
              key={c.id}
              aria-label={x(c.label)}
              className={cn(
                "bg-surface-recessed flex min-h-48 flex-col gap-2 rounded-lg p-2",
                over === c.id && "ring-ring ring-1",
              )}
              onDragOver={(e) => {
                if (drag) {
                  e.preventDefault()
                  setOver(c.id)
                }
              }}
              onDragLeave={() => setOver(undefined)}
              onDrop={() => {
                if (drag) t.patch(drag, { status: c.id })
                setDrag(undefined)
                setOver(undefined)
              }}
            >
              <h2 className="flex items-center gap-2 px-1 text-sm font-medium">
                {x(c.label)}
                <span className="text-muted-foreground font-normal tabular-nums">{list.length}</span>
              </h2>
              <ul className="grid gap-2">
                {list.map((i) => (
                  <li
                    key={i.id}
                    draggable
                    onDragStart={() => setDrag(i.id)}
                    onDragEnd={() => {
                      setDrag(undefined)
                      setOver(undefined)
                    }}
                    className={cn(
                      "bg-background rounded-md border p-2.5 text-sm",
                      drag === i.id && "opacity-50",
                    )}
                    onKeyDown={(e) => {
                      if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
                        e.preventDefault()
                        move(
                          i,
                          (e.key === "ArrowRight") === (getComputedStyle(e.currentTarget).direction !== "rtl")
                            ? 1
                            : -1,
                        )
                      }
                    }}
                  >
                    <p>{i.title}</p>
                    <div className="mt-1.5 flex items-center">
                      {i.tag && <Badge variant="outline">{i.tag}</Badge>}
                      <span className="ms-auto flex">
                        {ci > 0 && (
                          <IconButton
                            size="xs"
                            label={x([`Move ${i.title} back`, `Geri taşı: ${i.title}`])}
                            onClick={() => move(i, -1)}
                          >
                            <ChevronLeftIcon className="rtl:rotate-180" />
                          </IconButton>
                        )}
                        {ci < columns.length - 1 && (
                          <IconButton
                            size="xs"
                            label={x([`Move ${i.title} forward`, `İleri taşı: ${i.title}`])}
                            onClick={() => move(i, 1)}
                          >
                            <ChevronRightIcon className="rtl:rotate-180" />
                          </IconButton>
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <AddTask
                label={x([`Add to ${c.label[0]}`, `Ekle: ${c.label[1]}`])}
                onAdd={(title) => t.add(title, c.id)}
              />
            </section>
          )
        })}
      </div>
    </DashboardLayout>
  )
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
const firstWeekday = (locale: string) => {
  const l = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number }
    weekInfo?: { firstDay: number }
  }
  return (l.getWeekInfo?.().firstDay ?? l.weekInfo?.firstDay ?? 1) % 7
}
export interface CalendarEvent {
  id: string
  title: string
  at: Date
}
export function CalendarPage() {
  const x = useText()
  const { locale, date } = useLocale()
  const today = new Date(NOW)
  const [month, setMonth] = React.useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [day, setDay] = React.useState(today)
  const at = (d: number, h: number) => new Date(today.getFullYear(), today.getMonth(), d, h)
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => [
    { id: "1", title: x(["Design review", "Tasarım incelemesi"]), at: at(12, 10) },
    { id: "2", title: x(["Interview", "Görüşme"]), at: at(12, 15) },
    { id: "3", title: x(["Release 2.4", "2.4 sürümü"]), at: at(17, 9) },
    { id: "4", title: x(["Team lunch", "Ekip yemeği"]), at: at(20, 12) },
  ])
  const first = firstWeekday(locale)
  const start = new Date(month.getFullYear(), month.getMonth(), 1 - ((month.getDay() - first + 7) % 7))
  const days = Array.from(
    { length: 42 },
    (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
  )
  const of = (d: Date) => events.filter((e) => dayKey(e.at) === dayKey(d)).sort((a, b) => +a.at - +b.at)
  const go = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))
  const grid = React.useRef<HTMLDivElement>(null)
  const select = (d: Date) => {
    setDay(d)
    if (d.getMonth() !== month.getMonth()) setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
    requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus())
  }
  const keys: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
  return (
    <DashboardLayout
      title={<span className="capitalize">{date(month, { month: "long", year: "numeric" })}</span>}
      actions={
        <>
          <Button size="sm" variant="outline" onClick={() => select(today)}>
            {x(["Today", "Bugün"])}
          </Button>
          <IconButton label={x(["Previous month", "Önceki ay"])} onClick={() => go(-1)}>
            <ChevronLeftIcon className="rtl:rotate-180" />
          </IconButton>
          <IconButton label={x(["Next month", "Sonraki ay"])} onClick={() => go(1)}>
            <ChevronRightIcon className="rtl:rotate-180" />
          </IconButton>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <div
          ref={grid}
          className="bg-border grid grid-cols-7 gap-px overflow-hidden rounded-lg border"
          onKeyDown={(e) => {
            const n = keys[e.key]
            if (n) {
              e.preventDefault()
              select(new Date(day.getFullYear(), day.getMonth(), day.getDate() + n))
            }
          }}
        >
          {days.slice(0, 7).map((d) => (
            <span key={+d} className="bg-background text-muted-foreground p-1.5 text-center text-xs">
              {date(d, { weekday: "short" })}
            </span>
          ))}
          {days.map((d) => {
            const list = of(d),
              selected = dayKey(d) === dayKey(day)
            return (
              <button
                key={+d}
                type="button"
                tabIndex={selected ? 0 : -1}
                aria-pressed={selected}
                aria-current={dayKey(d) === dayKey(today) ? "date" : undefined}
                aria-label={`${date(d, { dateStyle: "full" })}${list.length ? `, ${x([`${list.length} events`, `${list.length} etkinlik`])}` : ""}`}
                onClick={() => select(d)}
                className={cn(
                  "bg-background hover:bg-accent focus-visible:ring-ring flex h-14 flex-col items-start gap-0.5 p-1.5 text-start outline-none focus-visible:z-10 focus-visible:ring-2 sm:h-20",
                  d.getMonth() !== month.getMonth() && "text-muted-foreground bg-surface-recessed",
                  selected && "bg-surface-selected",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center text-xs tabular-nums",
                    dayKey(d) === dayKey(today) && "bg-primary text-primary-foreground rounded-full",
                  )}
                >
                  {d.getDate()}
                </span>
                {list.slice(0, 2).map((e) => (
                  <span key={e.id} className="hidden w-full truncate text-2xs sm:block">
                    {e.title}
                  </span>
                ))}
                {list.length > 0 && <span className="bg-brand size-1 rounded-full sm:hidden" />}
              </button>
            )
          })}
        </div>
        <section>
          <Text variant="subheading" as="h2" className="mb-2">
            {date(day, { weekday: "long", day: "numeric", month: "long" })}
          </Text>
          <ul className="mb-3 grid gap-1.5">
            {of(day).map((e) => (
              <li key={e.id} className="border-brand border-s-2 ps-2.5 text-sm">
                {e.title}
                <span className="text-muted-foreground block text-xs">
                  {date(e.at, { timeStyle: "short" })}
                </span>
              </li>
            ))}
            {!of(day).length && (
              <li className="text-muted-foreground text-sm">{x(["Nothing planned", "Plan yok"])}</li>
            )}
          </ul>
          <AddTask
            label={x(["Add an event", "Etkinlik ekle"])}
            onAdd={(title) =>
              setEvents([
                ...events,
                {
                  id: `n${events.length}`,
                  title,
                  at: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9),
                },
              ])
            }
          />
        </section>
      </div>
    </DashboardLayout>
  )
}
export function HabitTrackerPage() {
  const x = useText()
  const { date } = useLocale()
  const days = Array.from({ length: 7 }, (_, i) => new Date(NOW - (6 - i) * DAY))
  const [habits, setHabits] = React.useState(() => [
    { id: "h1", name: x(["Read 20 minutes", "20 dakika oku"]), done: [0, 1, 2, 4, 5, 6] },
    { id: "h2", name: x(["Walk", "Yürüyüş"]), done: [1, 3, 4, 5] },
    { id: "h3", name: x(["No phone after 22:00", "22:00 sonrası telefon yok"]), done: [2, 5, 6] },
  ])
  const streak = (done: number[]) => {
    let n = 0
    for (let i = done.includes(6) ? 6 : 5; i >= 0 && done.includes(i); i--) n++
    return n
  }
  return (
    <DashboardLayout title={x(["Habits", "Alışkanlıklar"])}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-muted-foreground text-xs">
              <th scope="col" className="py-2 text-start font-normal">
                {x(["Habit", "Alışkanlık"])}
              </th>
              {days.map((d) => (
                <th key={+d} scope="col" className="w-10 font-normal">
                  {date(d, { weekday: "short" })}
                </th>
              ))}
              <th scope="col" className="w-16 font-normal">
                {x(["Streak", "Seri"])}
              </th>
            </tr>
          </thead>
          <tbody>
            {habits.map((h) => (
              <tr key={h.id} className="border-t">
                <th scope="row" className="py-2.5 text-start font-normal">
                  {h.name}
                </th>
                {days.map((d, i) => (
                  <td key={+d} className="text-center">
                    <Checkbox
                      aria-label={`${h.name}, ${date(d, { weekday: "long" })}`}
                      checked={h.done.includes(i)}
                      onCheckedChange={(on) =>
                        setHabits(
                          habits.map((o) =>
                            o.id === h.id
                              ? { ...o, done: on ? [...o.done, i] : o.done.filter((n) => n !== i) }
                              : o,
                          ),
                        )
                      }
                    />
                  </td>
                ))}
                <td className="text-center tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <FlameIcon
                      className={cn(
                        "size-3.5",
                        streak(h.done) >= 3 ? "text-warning" : "text-muted-foreground",
                      )}
                    />
                    {streak(h.done)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="max-w-sm">
        <AddTask
          label={x(["Add a habit", "Alışkanlık ekle"])}
          onAdd={(name) => setHabits([...habits, { id: `h${habits.length + 1}`, name, done: [] }])}
        />
      </div>
    </DashboardLayout>
  )
}
export function GoalTrackerPage() {
  const x = useText()
  const { percent, date } = useLocale()
  const [goals, setGoals] = React.useState(() => [
    {
      id: "g1",
      title: x(["Publish version 2.4", "2.4 sürümünü yayımla"]),
      due: NOW + 9 * DAY,
      steps: [
        ["Freeze features", "Özellikleri dondur", 1],
        ["Test on three systems", "Üç sistemde test et", 1],
        ["Write the notes", "Notları yaz", 0],
      ] as [string, string, number][],
    },
    {
      id: "g2",
      title: x(["Learn sound editing", "Ses düzenlemeyi öğren"]),
      due: NOW + 60 * DAY,
      steps: [
        ["Finish the first course", "İlk dersi bitir", 1],
        ["Clean ten recordings", "On kayıt temizle", 0],
        ["Publish an episode", "Bir bölüm yayımla", 0],
      ] as [string, string, number][],
    },
  ])
  const id = React.useId()
  return (
    <DashboardLayout title={x(["Goals", "Hedefler"])}>
      <div className="divide-separator divide-y border-y">
        {goals.map((g) => {
          const done = g.steps.filter((s) => s[2]).length / g.steps.length
          return (
            <section key={g.id} aria-labelledby={id + g.id} className="py-4">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <Text id={id + g.id} variant="subheading" as="h2">
                  {g.title}
                </Text>
                <span className="text-muted-foreground text-xs">
                  {x(["Due", "Bitiş"])}: {date(g.due, { day: "numeric", month: "long" })}
                </span>
                <span className="ms-auto text-xs tabular-nums">{percent(done)}</span>
              </div>
              <Progress aria-label={g.title} value={done * 100} className="my-2.5" />
              <ul className="grid gap-1.5">
                {g.steps.map((s, i) => (
                  <li key={s[0]} className="flex items-center gap-2.5 text-sm">
                    <Checkbox
                      id={`${id}${g.id}${i}`}
                      checked={!!s[2]}
                      onCheckedChange={(on) =>
                        setGoals(
                          goals.map((o) =>
                            o === g
                              ? {
                                  ...o,
                                  steps: o.steps.map((p, j) => (j === i ? [p[0], p[1], on ? 1 : 0] : p)),
                                }
                              : o,
                          ),
                        )
                      }
                    />
                    <label htmlFor={`${id}${g.id}${i}`}>{x([s[0], s[1]])}</label>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </DashboardLayout>
  )
}
export function PersonalDashboardPage() {
  const x = useText()
  const { date } = useLocale()
  const t = useTasks()
  const words = series(7, 900, 400)
  return (
    <DashboardLayout
      title={x(["Good afternoon, Deniz", "İyi günler Deniz"])}
      description={date(NOW, { dateStyle: "full" })}
    >
      <StatisticsRow
        metrics={[
          {
            id: "a",
            label: ["Open tasks", "Açık görev"],
            value: String(t.tasks.filter((i) => i.status !== "done").length),
          },
          { id: "b", label: ["Words this week", "Bu haftaki kelime"], value: "6,240", change: 0.18 },
          { id: "c", label: ["Recorded", "Kaydedilen"], value: "2 h 14 min", change: 0.06 },
          { id: "d", label: ["Agent runs", "Ajan çalışması"], value: "31", change: -0.04 },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <Text variant="subheading" as="h2" className="mb-1">
            {x(["Next up", "Sıradaki"])}
          </Text>
          <TaskList tasks={t.tasks.filter((i) => i.status !== "done").slice(0, 4)} onChange={t.patch} />
        </section>
        <ChartPanel
          title={["Words written", "Yazılan kelime"]}
          type="bar"
          height={180}
          index="day"
          series={[{ key: "words", label: ["Words", "Kelime"] }]}
          data={words.map((w, i) => ({ day: date(NOW - (6 - i) * DAY, { weekday: "short" }), words: w }))}
        />
      </div>
      <section>
        <Text variant="subheading" as="h2" className="mb-1">
          {x(["Recent", "Son etkinlik"])}
        </Text>
        <ActivityFeed
          now={NOW}
          items={[
            {
              id: "1",
              actor: "Maya Lindqvist",
              text: ["commented on Release plan", "Release plan üzerine yorum yazdı"],
              at: minutesAgo(14),
            },
            {
              id: "2",
              actor: "Researcher",
              text: [
                "finished comparing transcription engines",
                "yazıya dökme motorlarının karşılaştırmasını bitirdi",
              ],
              at: minutesAgo(210),
            },
            {
              id: "3",
              actor: "Tomás Rivera",
              text: ["shared Interview 04", "Interview 04 kaydını paylaştı"],
              at: minutesAgo(1500),
            },
          ]}
        />
      </section>
    </DashboardLayout>
  )
}
export const pages = {
  "personal-dashboard": PersonalDashboardPage,
  "task-manager": TaskManagerPage,
  checklist: ChecklistPage,
  "kanban-board": KanbanPage,
  calendar: CalendarPage,
  "habit-tracker": HabitTrackerPage,
  "goal-tracker": GoalTrackerPage,
}
