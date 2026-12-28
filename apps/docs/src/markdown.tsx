import { cn, CopyButton, Prose } from "@kaiwen-ui/web"
import { useText } from "@kaiwen-ui/core"
import * as React from "react"

const Response = React.lazy(() => import("@kaiwen-ui/web/response").then((m) => ({ default: m.Response })))
const Highlight = React.lazy(() => import("./highlight.tsx"))
export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")

export function Code({ code, language = "tsx", label }: { code: string; language?: string; label?: string }) {
  const x = useText()
  // Commands wrap: a scrollbar would hide the end of a single line.
  const wrap = ["bash", "sh", "powershell"].includes(language)
  const plain = <code>{code}</code>
  return (
    <div dir="ltr" className="bg-surface-recessed flex items-start rounded-lg border">
      <pre
        tabIndex={0}
        aria-label={label ?? x(["Code", "Kod"])}
        className={cn(
          "focus-visible:ring-ring max-h-[32rem] min-w-0 flex-1 overflow-auto rounded-lg border-0! bg-transparent! p-3 font-mono text-xs! leading-5 outline-none focus-visible:ring-2",
          wrap && "wrap-anywhere whitespace-pre-wrap",
        )}
      >
        <React.Suspense fallback={plain}>
          <Highlight code={code} language={language} />
        </React.Suspense>
      </pre>
      <CopyButton value={code} className="m-1.5 shrink-0" />
    </div>
  )
}
const textOf = (node: React.ReactNode): string =>
  Array.isArray(node)
    ? node.map(textOf).join("")
    : React.isValidElement<{ children?: React.ReactNode }>(node)
      ? textOf(node.props.children)
      : typeof node === "string" || typeof node === "number"
        ? String(node)
        : ""
const heading = (Tag: "h2" | "h3") =>
  function Heading({ children }: { children?: React.ReactNode; className?: string; node?: unknown }) {
    return (
      <Tag id={slug(textOf(children))} className="scroll-mt-6">
        {children}
      </Tag>
    )
  }
/** Splits fenced code out, so it uses the same block as the rest of the site. */
export function Markdown({ source }: { source: string }) {
  const parts = source.split(/^```(\w*)\n([\s\S]*?)^```$/m)
  return (
    <Prose className="max-w-none">
      <React.Suspense fallback={null}>
        {parts.map((part, i) => {
          if (i % 3 === 1) return null
          if (i % 3 === 2) return <Code key={i} code={part.trimEnd()} language={parts[i - 1] || "text"} />
          return part.trim() ? (
            <Response key={i} mode="static" components={{ h2: heading("h2"), h3: heading("h3") }}>
              {part}
            </Response>
          ) : null
        })}
      </React.Suspense>
    </Prose>
  )
}
export const headings = (source: string) =>
  [...source.replace(/^```[\s\S]*?^```$/gm, "").matchAll(/^## (.+)$/gm)].map((m) => m[1].replace(/`/g, ""))
