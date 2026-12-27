import { LocaleProvider } from "@kaiwen/ui-core"
import { PortalHost, ThemeProvider, ToastProvider } from "@kaiwen/ui-native"
import type { NativeThemeState } from "@kaiwen/ui-native"
import { getLocales } from "expo-localization"
import type * as React from "react"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider } from "react-native-safe-area-context"

export function Providers({ children, locale, mode }: { children: React.ReactNode; locale?: string; mode?: NativeThemeState["mode"] }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LocaleProvider {...(locale ? { locale } : { systemLocales: getLocales().map((l) => l.languageTag) })}>
          <ThemeProvider defaults={mode ? { mode } : undefined}><ToastProvider>{children}</ToastProvider><PortalHost /></ThemeProvider>
        </LocaleProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
