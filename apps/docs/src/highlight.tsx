import { highlightCode } from "@kaiwen-ui/web/highlight"
import * as React from "react"

export default function Highlight({ code, language }: { code: string; language: string }) {
  const [result, setResult] = React.useState<{ code: string; lines: React.ReactNode[] }>()
  React.useEffect(() => {
    let active = true
    highlightCode(code, language).then(
      (lines) => active && lines && setResult({ code, lines }),
      () => {},
    )
    return () => {
      active = false
    }
  }, [code, language])
  if (result?.code !== code) return <code>{code}</code>
  return (
    <code>
      {result.lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && "\n"}
          {line}
        </React.Fragment>
      ))}
    </code>
  )
}
