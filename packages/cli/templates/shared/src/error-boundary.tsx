import { Button } from "@kaiwen-ui/web"
import { useT } from "@kaiwen-ui/core"
import * as React from "react"

function Fallback({ error }: { error: Error }) {
  const t = useT()
  return (
    <main role="alert" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-lg font-semibold">{t("app.error")}</h1>
      <p className="text-muted-foreground">{t("app.errorHelp")}</p>
      <code className="text-muted-foreground max-w-prose text-xs break-words">{error.message}</code>
      <Button onClick={() => window.location.reload()}>{t("app.reload")}</Button>
    </main>
  )
}
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    return this.state.error ? <Fallback error={this.state.error} /> : this.props.children
  }
}
