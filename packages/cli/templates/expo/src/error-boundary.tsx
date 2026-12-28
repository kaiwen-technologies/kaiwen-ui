import { useT } from "@kaiwen-ui/core"
import { Button, Text } from "@kaiwen-ui/native"
import * as React from "react"
import { View } from "react-native"

function Fallback({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const t = useT()
  return (
    <View role="alert" className="bg-background flex-1 items-center justify-center gap-3 p-6">
      <Text role="heading" className="text-lg font-semibold">
        {t("app.error")}
      </Text>
      <Text className="text-muted-foreground text-center">{error.message}</Text>
      <Button onPress={onRetry}>
        <Text>{t("app.reload")}</Text>
      </Button>
    </View>
  )
}
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    return this.state.error ? (
      <Fallback error={this.state.error} onRetry={() => this.setState({ error: undefined })} />
    ) : (
      this.props.children
    )
  }
}
