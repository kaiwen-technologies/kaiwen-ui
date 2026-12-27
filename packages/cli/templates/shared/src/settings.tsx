import { useT } from "@kaiwen/ui-core"
import { LanguageSettings, ThemeSettings } from "@kaiwen/ui-templates"

export default function Settings() {
  const t = useT()
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">{t("app.settings")}</h1>
      <section aria-labelledby="appearance">
        <h2 id="appearance" className="mb-2 font-medium">
          {t("app.appearance")}
        </h2>
        <ThemeSettings />
      </section>
      <section aria-labelledby="language">
        <h2 id="language" className="mb-2 font-medium">
          {t("app.language")}
        </h2>
        <LanguageSettings />
      </section>
    </div>
  )
}
