import { LocaleProvider, useT } from "@kaiwen-ui/core"
import { PortalHost, ThemeProvider, ToastProvider } from "@kaiwen-ui/native"
import { BottomTabLayout } from "@kaiwen-ui/native/templates"
import { getLocales } from "expo-localization"
import { StatusBar } from "expo-status-bar"
import * as React from "react"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { ErrorBoundary } from "./error-boundary"
import { messages } from "./messages"
import { pages } from "./pages"
import { storage } from "./storage"
import { theme } from "./theme"

function Tabs() {
  const t = useT()
  const [current, setCurrent] = React.useState(pages[0]!.id)
  const Page = pages.find((p) => p.id === current)!.component
  return (
    <BottomTabLayout
      items={pages.map((p) => ({ id: p.id, label: p.label(t), icon: p.icon }))}
      value={current}
      onValueChange={setCurrent}
    >
      <Page />
    </BottomTabLayout>
  )
}
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LocaleProvider
          messages={messages}
          storage={storage}
          systemLocales={getLocales().map((l) => l.languageTag)}
        >
          <ThemeProvider theme={theme} storage={storage}>
            <ToastProvider>
              <StatusBar style="auto" />
              <ErrorBoundary>
                <Tabs />
              </ErrorBoundary>
            </ToastProvider>
            <PortalHost />
          </ThemeProvider>
        </LocaleProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
