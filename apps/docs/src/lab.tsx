import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Checkbox,
  DataTable,
  Field,
  FieldLabel,
  NativeSelect,
  NativeSelectOption,
  Progress,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from "@kaiwen-ui/web"
import { useText, type L } from "@kaiwen-ui/core"
import { compareReports, runCases, type BenchmarkReport, type BenchmarkResult } from "kaiwen-ui/bench"
import { PageHeader } from "@kaiwen-ui/templates"
import type { ColumnDef } from "@tanstack/react-table"
import { DownloadIcon, PlayIcon, SquareIcon, UploadIcon } from "lucide-react"
import * as React from "react"
import bundle from "./generated/bundle.json"
import { Column } from "./guides-page.tsx"
import type { FrameReport, Suite } from "./lab/cases.tsx"

const suiteLabels: Record<Suite, L> = {
  component: ["Components", "Bileşenler"],
  layout: ["Layout", "Yerleşim"],
  data: ["Data", "Veri"],
  audio: ["Audio", "Ses"],
  semantic: ["Semantic registry", "Anlamsal kayıt"],
}
const scales: Record<string, readonly number[]> = { small: [100, 1000], full: [100, 1000, 10_000] }
type LabReport = BenchmarkReport & { frames?: FrameReport[] }

const limitations = [
  "Browsers round their clocks, so values under 0.1 ms are approximate.",
  "Other tabs, power saving and extensions change the result.",
  "Times cover React, DOM changes and layout, but not paint.",
  "Audio cases use fixed sample data and never open the microphone.",
]
const environment = (): BenchmarkReport["environment"] => ({
  library: "0.1.0",
  platform: "browser",
  runtime: navigator.userAgent,
  hardware: `${navigator.hardwareConcurrency} threads, ${window.devicePixelRatio}x, ${window.innerWidth}×${window.innerHeight}`,
  mode: import.meta.env.DEV ? "development" : "production",
})
export async function runLab(options: {
  suites: readonly Suite[]
  sizes?: readonly number[]
  samples?: number
  frames?: boolean
  signal?: AbortSignal
  onProgress?: (done: number, total: number, id: string) => void
}): Promise<LabReport> {
  const { casesFor, measureFrames } = await import("./lab/cases.tsx")
  const cases = await casesFor(options.suites, options.sizes ?? scales.small)
  const paced = cases.map((c) => ({
    ...c,
    setup: async () => {
      await new Promise((r) => setTimeout(r))
      await c.setup?.()
    },
  }))
  const report: LabReport = await runCases(paced, environment(), {
    samples: options.samples ?? 20,
    limitations,
    signal: options.signal,
    onResult: (r, done, total) => options.onProgress?.(done, total, r.id),
  })
  if (options.frames) report.frames = [await measureFrames("full"), await measureFrames("reduced")]
  return report
}
declare global {
  interface Window {
    kaiwenLab?: { run: typeof runLab }
  }
}

const ms = (n: number) => (n < 0.1 ? n.toFixed(3) : n < 10 ? n.toFixed(2) : n.toFixed(1))
const kb = (n: number) => `${(n / 1024).toFixed(1)}`

function Runner() {
  const x = useText()
  const [selected, setSelected] = React.useState<Suite[]>(["component", "layout"])
  const [scale, setScale] = React.useState("small")
  const [frames, setFrames] = React.useState(true)
  const [progress, setProgress] = React.useState<{ done: number; total: number; id: string }>()
  const [report, setReport] = React.useState<LabReport>()
  const [baseline, setBaseline] = React.useState<LabReport>()
  const [error, setError] = React.useState<string>()
  const abort = React.useRef<AbortController>(null)
  const file = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    window.kaiwenLab = { run: runLab }
    return () => {
      delete window.kaiwenLab
      abort.current?.abort()
    }
  }, [])
  const run = async () => {
    const controller = new AbortController()
    abort.current = controller
    setError(undefined)
    setProgress({ done: 0, total: 1, id: "" })
    try {
      setReport(
        await runLab({
          suites: selected,
          sizes: scales[scale],
          frames,
          signal: controller.signal,
          onProgress: (done, total, id) => setProgress({ done, total, id }),
        }),
      )
    } catch (e) {
      if (!controller.signal.aborted) setError(String(e))
    } finally {
      setProgress(undefined)
    }
  }
  const load = async (f: File) => {
    try {
      const value = JSON.parse(await f.text()) as LabReport
      if (!Array.isArray(value.results) || !value.environment) throw new Error()
      setBaseline(value)
      setError(undefined)
    } catch {
      setError(
        x([
          "This file is not a benchmark report. Choose a JSON file downloaded here.",
          "Bu dosya bir ölçüm raporu değil. Buradan indirilen bir JSON dosyası seçin.",
        ]),
      )
    }
  }
  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }))
    Object.assign(document.createElement("a"), { href: url, download: "kaiwen-benchmark.json" }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const { rows, problem } = React.useMemo(() => {
    if (!report) return { rows: [], problem: undefined }
    try {
      const changes = new Map((baseline ? compareReports(baseline, report) : []).map((c) => [c.id, c]))
      return { rows: report.results.map((r) => ({ ...r, change: changes.get(r.id) })), problem: undefined }
    } catch (e) {
      return { rows: report.results.map((r) => ({ ...r, change: undefined })), problem: (e as Error).message }
    }
  }, [report, baseline])
  type Row = BenchmarkResult & { change?: ReturnType<typeof compareReports>[number] }
  const columns: ColumnDef<Row>[] = [
    {
      accessorKey: "id",
      header: x(["Case", "Durum"]),
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span>,
    },
    ...(["median", "p75", "p95"] as const).map((k): ColumnDef<Row> => ({
      accessorKey: k,
      header: k === "median" ? x(["Median ms", "Ortanca ms"]) : `${k} ms`,
      cell: ({ row }) => <span className="tabular-nums">{ms(row.original[k])}</span>,
    })),
    { accessorKey: "samples", header: x(["Samples", "Örnek"]) },
    ...(baseline
      ? [
          {
            id: "change",
            header: x(["Change", "Değişim"]),
            accessorFn: (r: Row) => r.change?.change ?? 0,
            cell: ({ row }) => {
              const c = row.original.change
              return c ? (
                <Badge
                  variant={
                    c.verdict === "slower" ? "destructive" : c.verdict === "faster" ? "secondary" : "outline"
                  }
                  className="tabular-nums"
                >
                  {c.change > 0 ? "+" : ""}
                  {Math.round(c.change * 100)}%{" "}
                  {c.verdict === "same"
                    ? x(["same", "aynı"])
                    : c.verdict === "slower"
                      ? x(["slower", "yavaş"])
                      : x(["faster", "hızlı"])}
                </Badge>
              ) : (
                ""
              )
            },
          } satisfies ColumnDef<Row>,
        ]
      : []),
  ]
  return (
    <div className="grid gap-4">
      {import.meta.env.DEV && (
        <Alert>
          <AlertDescription>
            {x([
              "This is a development build. Its times are higher than in production.",
              "Bu bir geliştirme derlemesi. Süreler üretimdekinden yüksektir.",
            ])}
          </AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {(Object.keys(suiteLabels) as Suite[]).map((s) => (
          <Field key={s} orientation="horizontal" className="w-auto">
            <Checkbox
              id={`s-${s}`}
              disabled={!!progress}
              checked={selected.includes(s)}
              onCheckedChange={(on) => setSelected(on ? [...selected, s] : selected.filter((v) => v !== s))}
            />
            <FieldLabel htmlFor={`s-${s}`} className="font-normal">
              {x(suiteLabels[s])}
            </FieldLabel>
          </Field>
        ))}
        <Field orientation="horizontal" className="w-auto">
          <Checkbox
            id="s-frames"
            disabled={!!progress}
            checked={frames}
            onCheckedChange={(on) => setFrames(on === true)}
          />
          <FieldLabel htmlFor="s-frames" className="font-normal">
            {x(["Animation frames", "Animasyon kareleri"])}
          </FieldLabel>
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <NativeSelect
          size="sm"
          aria-label={x(["Data size", "Veri boyutu"])}
          disabled={!!progress}
          value={scale}
          onChange={(e) => setScale(e.target.value)}
        >
          <NativeSelectOption value="small">
            {x(["Up to 1,000 rows", "En çok 1.000 satır"])}
          </NativeSelectOption>
          <NativeSelectOption value="full">
            {x(["Up to 10,000 rows", "En çok 10.000 satır"])}
          </NativeSelectOption>
        </NativeSelect>
        {progress ? (
          <Button size="sm" variant="outline" onClick={() => abort.current?.abort()}>
            <SquareIcon />
            {x(["Stop", "Durdur"])}
          </Button>
        ) : (
          <Button size="sm" disabled={!selected.length} onClick={() => void run()}>
            <PlayIcon />
            {x(["Run", "Çalıştır"])}
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => file.current?.click()}>
          <UploadIcon />
          {x(["Compare with a file", "Dosyayla karşılaştır"])}
        </Button>
        {report && (
          <>
            <Button size="sm" variant="outline" onClick={() => setBaseline(report)}>
              {x(["Use as baseline", "Temel olarak kullan"])}
            </Button>
            <Button size="sm" variant="outline" onClick={save}>
              <DownloadIcon />
              JSON
            </Button>
          </>
        )}
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="hidden"
          tabIndex={-1}
          aria-label={x(["Benchmark report", "Ölçüm raporu"])}
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ""
            if (f) void load(f)
          }}
        />
      </div>
      <div role="status">
        {progress && (
          <div className="grid gap-1.5">
            <Progress
              aria-label={x(["Benchmark progress", "Ölçüm ilerlemesi"])}
              value={(progress.done / progress.total) * 100}
            />
            <p className="text-muted-foreground truncate font-mono text-xs">
              {progress.id || x(["Warming up", "Isınıyor"])}
            </p>
          </div>
        )}
      </div>
      {(error || problem) && (
        <Alert variant="destructive">
          <AlertDescription>{error ?? problem}</AlertDescription>
        </Alert>
      )}
      {report && (
        <>
          <DataTable<Row>
            label={x(["Results", "Sonuçlar"])}
            columns={columns}
            data={rows}
            getRowId={(r) => r.id}
            pageSize={0}
          />
          {report.frames && (
            <div>
              <Text variant="subheading" as="h2">
                {x(["Animation", "Animasyon"])}
              </Text>
              <ul className="mt-2 divide-y border-y text-xs">
                {report.frames.map((f) => (
                  <li key={f.motion} className="flex flex-wrap gap-x-6 gap-y-1 px-2 py-2 tabular-nums">
                    <span className="w-32">
                      {f.motion === "full"
                        ? x(["Full motion", "Tam hareket"])
                        : x(["Reduced motion", "Azaltılmış hareket"])}
                    </span>
                    <span>
                      {x(["median", "ortanca"])} {ms(f.medianFrame)} ms
                    </span>
                    <span>p95 {ms(f.p95Frame)} ms</span>
                    <span>
                      {x(["dropped", "atlanan"])} {f.dropped}/{f.frames}
                    </span>
                    <span>
                      {x(["long tasks", "uzun görev"])} {f.longTasks}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="text-muted-foreground text-xs">
            <p>{report.environment.runtime}</p>
            <p>
              {report.environment.hardware}, {report.environment.mode}, {report.warmup}
            </p>
            <ul className="mt-2 list-disc ps-4">
              {report.limitations.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
type Size = { kind: string; id: string; raw: number; min: number; gzip: number }
function Bundle() {
  const x = useText()
  const columns: ColumnDef<Size>[] = [
    {
      accessorKey: "id",
      header: x(["Import", "İçe aktarma"]),
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.id}</span>,
    },
    { accessorKey: "kind", header: x(["Kind", "Tür"]) },
    ...(["raw", "min", "gzip"] as const).map((k): ColumnDef<Size> => ({
      accessorKey: k,
      header: `${{ raw: x(["Raw", "Ham"]), min: x(["Minified", "Küçültülmüş"]), gzip: "gzip" }[k]} kB`,
      cell: ({ row }) => <span className="tabular-nums">{kb(row.original[k])}</span>,
    })),
  ]
  const all = bundle.results.find((r) => r.id === "@kaiwen-ui/web")
  const one = bundle.results.find((r) => r.id === "button")
  return (
    <div className="grid gap-3">
      {all && one && (
        <p>
          {x([
            `Importing only Button costs ${kb(one.gzip)} kB gzip. The whole entry is ${kb(all.gzip)} kB, so unused components are dropped.`,
            `Yalnız Button ${kb(one.gzip)} kB gzip. Girişin tamamı ${kb(all.gzip)} kB; kullanılmayan bileşenler pakete girmiyor.`,
          ])}
        </p>
      )}
      <DataTable<Size>
        label={x(["Bundle sizes", "Paket boyutları"])}
        columns={columns}
        data={bundle.results}
        getRowId={(r) => r.kind + r.id}
        pageSize={25}
      />
      <p className="text-muted-foreground text-xs">
        {x([
          "Without React and React DOM. Shared code is counted for each import, so rows do not add up. Measured with `pnpm bundle`.",
          "React ve React DOM hariç. Ortak kod her satırda sayılır, bu yüzden satırlar toplanmaz. `pnpm bundle` ile ölçüldü.",
        ])}
      </p>
    </div>
  )
}
export function Lab() {
  const x = useText()
  return (
    <Column>
      <PageHeader
        title={x(["Performance Lab", "Performans Laboratuvarı"])}
        description={x([
          "Measures the real components in this browser. Nothing leaves your device.",
          "Gerçek bileşenleri bu tarayıcıda ölçer. Hiçbir veri cihazınızdan çıkmaz.",
        ])}
      />
      <Tabs defaultValue="run" className="mt-4">
        <TabsList variant="line">
          <TabsTrigger value="run">{x(["Benchmarks", "Ölçümler"])}</TabsTrigger>
          <TabsTrigger value="bundle">{x(["Bundle size", "Paket boyutu"])}</TabsTrigger>
        </TabsList>
        <TabsContent value="run" className="pt-4">
          <Runner />
        </TabsContent>
        <TabsContent value="bundle" className="pt-4">
          <Bundle />
        </TabsContent>
      </Tabs>
    </Column>
  )
}
