import { useLocale, useT } from "@kaiwen/ui-core"
import { SegmentedControl, useTheme, type NativeThemeState } from "@kaiwen/ui-native"
import { SettingsLayout } from "@kaiwen/ui-native/templates"
import { View } from "react-native"

const names: Record<string, string> = { en: "English", tr: "Türkçe" }

export function Settings() {
  const t = useT()
  const theme = useTheme()
  const { locales, locale, setLocale } = useLocale()
  return (
    <SettingsLayout
      title={t("app.settings")}
      groups={[
        {
          id: "appearance",
          title: t("app.appearance"),
          children: (
            <View className="p-4">
              <SegmentedControl
                label={t("app.appearance")}
                value={theme.mode}
                onValueChange={(mode) => theme.update({ mode: mode as NativeThemeState["mode"] })}
                options={(["light", "dark", "system"] as const).map((value) => ({
                  value,
                  label: t(`theme.${value}`),
                }))}
              />
            </View>
          ),
        },
        {
          id: "language",
          title: t("app.language"),
          children: (
            <View className="p-4">
              <SegmentedControl
                label={t("app.language")}
                value={locale}
                onValueChange={setLocale}
                options={locales.map((value) => ({ value, label: names[value] ?? value }))}
              />
            </View>
          ),
        },
      ]}
    />
  )
}
