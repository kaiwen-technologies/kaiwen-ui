import { Button, Empty, EmptyDescription, EmptyHeader, EmptyTitle, IconButton, Input } from "@kaiwen-ui/web"
import { useT } from "@kaiwen-ui/core"
import { browserStorage } from "@kaiwen-ui/web/theme"
import { PlusIcon, Trash2Icon } from "lucide-react"
import * as React from "react"

const key = "__NAME__:titles"
const load = (): string[] => {
  try {
    const saved: unknown = JSON.parse(browserStorage.get(key) ?? "[]")
    return Array.isArray(saved) ? saved.filter((v) => typeof v === "string") : []
  } catch {
    return []
  }
}

/** Example page with saved data. Replace it with your own. */
export default function Home() {
  const t = useT()
  const [titles, setTitles] = React.useState(load)
  const [draft, setDraft] = React.useState("")
  React.useEffect(() => {
    void browserStorage.set(key, JSON.stringify(titles))
  }, [titles])
  const add = (e: React.FormEvent) => {
    e.preventDefault()
    const title = draft.trim()
    if (!title || titles.includes(title)) return
    setTitles([...titles, title])
    setDraft("")
  }
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <header className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold">{t("home.title")}</h1>
        <p className="text-muted-foreground tabular-nums">{t("home.count", { count: titles.length })}</p>
      </header>
      <form onSubmit={add} className="flex gap-2">
        <Input
          aria-label={t("home.field")}
          placeholder={t("home.field")}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <Button type="submit" disabled={!draft.trim()}>
          <PlusIcon />
          {t("home.add")}
        </Button>
      </form>
      {titles.length ? (
        <ul className="divide-y border-y">
          {titles.map((title) => (
            <li key={title} className="flex items-center justify-between gap-2 py-1.5">
              <span className="min-w-0 truncate">{title}</span>
              <IconButton
                label={t("home.remove", { title })}
                onClick={() => setTitles(titles.filter((v) => v !== title))}
              >
                <Trash2Icon />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{t("home.empty")}</EmptyTitle>
            <EmptyDescription>{t("home.emptyHelp")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
