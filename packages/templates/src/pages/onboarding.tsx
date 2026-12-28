"use client"

import { Button, cn, Progress, RadioGroup, RadioGroupItem, Text, useOptionalTheme } from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import { BellIcon, CheckIcon, FileTextIcon, MicIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import * as React from "react"
import { DeviceSelectionPanel } from "../blocks/audio.tsx"
import { FileUploadForm, SchemaForm, type FormFieldSpec } from "../blocks/forms.tsx"
import { PermissionPrompt } from "../blocks/system.tsx"
import { CenteredFormLayout } from "../layouts.tsx"
import { useText, type L } from "../text.ts"

interface StepProps {
  next: () => void
}
interface Step {
  id: string
  title: L
  description?: L
  optional?: boolean
  /** Has its own submit button. */ form?: FormFieldSpec[]
  body?: (p: StepProps) => React.ReactNode
}

const text = (name: string, label: L, extra: Partial<FormFieldSpec> = {}): FormFieldSpec => ({
  name,
  label,
  required: true,
  ...extra,
})
export function ChoiceCards({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string
  options: { value: string; label: React.ReactNode; description?: React.ReactNode; icon?: React.ReactNode }[]
  value: string
  onValueChange: (v: string) => void
}) {
  const id = React.useId()
  return (
    <RadioGroup aria-label={label} value={value} onValueChange={onValueChange} className="grid gap-2">
      {options.map((o) => (
        <label
          key={o.value}
          htmlFor={id + o.value}
          className={cn(
            "hover:bg-accent has-focus-visible:ring-ring flex cursor-default items-center gap-3 rounded-lg border p-3 has-focus-visible:ring-2",
            o.value === value && "border-foreground",
          )}
        >
          {o.icon && <span className="text-muted-foreground [&_svg]:size-4.5">{o.icon}</span>}
          <span className="flex-1">
            <span className="block font-medium">{o.label}</span>
            {o.description && <span className="text-muted-foreground text-xs">{o.description}</span>}
          </span>
          <RadioGroupItem id={id + o.value} value={o.value} />
        </label>
      ))}
    </RadioGroup>
  )
}
function LanguageChoice() {
  const { locale, locales, setLocale, t } = useLocale()
  return (
    <ChoiceCards
      label={t("locale.label")}
      value={locale}
      onValueChange={setLocale}
      options={locales.map((l) => ({
        value: l,
        label: <span lang={l}>{new Intl.DisplayNames([l], { type: "language" }).of(l)}</span>,
      }))}
    />
  )
}
function ThemeChoice() {
  const { t } = useLocale()
  const theme = useOptionalTheme()
  if (!theme) return null
  return (
    <ChoiceCards
      label={t("theme.label")}
      value={theme.mode}
      onValueChange={(v) => theme.setMode(v as "light")}
      options={[
        { value: "light", label: t("theme.light"), icon: <SunIcon /> },
        { value: "dark", label: t("theme.dark"), icon: <MoonIcon /> },
        { value: "system", label: t("theme.system"), icon: <MonitorIcon /> },
      ]}
    />
  )
}
function Checklist() {
  const x = useText()
  const { percent } = useLocale()
  const [done, setDone] = React.useState<string[]>(["note"])
  const items: [string, L][] = [
    ["note", ["Create your first note", "İlk notunuzu oluşturun"]],
    ["import", ["Import a folder", "Bir klasör içe aktarın"]],
    ["shortcut", ["Open the command palette", "Komut paletini açın"]],
    ["agent", ["Ask an agent a question", "Bir ajana soru sorun"]],
  ]
  return (
    <div>
      <div className="mb-2 flex items-center gap-3">
        <Progress
          aria-label={x(["Setup progress", "Kurulum ilerlemesi"])}
          value={(done.length / items.length) * 100}
          className="flex-1"
        />
        <span className="text-xs tabular-nums">{percent(done.length / items.length)}</span>
      </div>
      <ul className="divide-separator divide-y border-y">
        {items.map(([id, l]) => {
          const on = done.includes(id)
          return (
            <li key={id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setDone(on ? done.filter((d) => d !== id) : [...done, id])}
                className="hover:bg-accent focus-visible:ring-ring flex w-full items-center gap-3 px-1 py-2.5 text-start outline-none focus-visible:ring-2"
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border",
                    on && "bg-primary text-primary-foreground border-primary",
                  )}
                >
                  {on && <CheckIcon className="size-3" />}
                </span>
                <span className={cn(on && "text-muted-foreground line-through")}>{x(l)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
function Permissions() {
  const x = useText()
  const [state, setState] = React.useState<Record<string, boolean>>({})
  const list: { id: string; title: L; reason: L; icon: React.ReactNode }[] = [
    {
      id: "mic",
      title: ["Microphone", "Mikrofon"],
      reason: ["Needed only while you record or dictate.", "Yalnızca kayıt ve dikte sırasında gerekir."],
      icon: <MicIcon />,
    },
    {
      id: "bell",
      title: ["Notifications", "Bildirimler"],
      reason: ["Tells you when an agent needs an answer.", "Bir ajan yanıt beklediğinde haber verir."],
      icon: <BellIcon />,
    },
  ]
  return (
    <div className="grid gap-2">
      {list.map((p) =>
        p.id in state ? (
          <p
            key={p.id}
            role="status"
            className="text-muted-foreground flex items-center gap-2 rounded-lg border p-3 [&_svg]:size-4"
          >
            {p.icon}
            {x(p.title)}
            <span className="ms-auto">
              {x(state[p.id] ? ["Allowed", "İzin verildi"] : ["Skipped", "Atlandı"])}
            </span>
          </p>
        ) : (
          <PermissionPrompt
            key={p.id}
            {...p}
            onAllow={() => setState({ ...state, [p.id]: true })}
            onDeny={() => setState({ ...state, [p.id]: false })}
          />
        ),
      )}
    </div>
  )
}
function Devices() {
  const [d, set] = React.useState<{ input?: string; output?: string }>({})
  return (
    <DeviceSelectionPanel
      {...d}
      onInputChange={(input) => set({ ...d, input })}
      onOutputChange={(output) => set({ ...d, output })}
    />
  )
}
function Import({ next }: StepProps) {
  const x = useText()
  const [files, setFiles] = React.useState<File[]>([])
  return (
    <div className="grid gap-3">
      <FileUploadForm accept=".md,.txt,.json,.csv" onFiles={(f) => setFiles([...files, ...f])} />
      {files.length > 0 && (
        <>
          <ul className="text-xs">
            {files.map((f, i) => (
              <li key={i} className="flex items-center gap-2 py-1">
                <FileTextIcon className="size-3.5" />
                {f.name}
              </li>
            ))}
          </ul>
          <Button onClick={next}>
            {x([`Import ${files.length} files`, `${files.length} dosyayı içe aktar`])}
          </Button>
        </>
      )}
    </div>
  )
}

export const onboardingSteps = {
  welcome: {
    id: "welcome",
    title: ["Welcome", "Hoş geldiniz"],
    description: [
      "A quiet place for notes, audio and agents. Setup takes about a minute.",
      "Notlar, ses ve ajanlar için sakin bir yer. Kurulum yaklaşık bir dakika sürer.",
    ],
  },
  "getting-started": {
    id: "getting-started",
    title: ["Getting started", "Başlarken"],
    description: ["Four small steps. Do them in any order.", "Dört küçük adım. İstediğiniz sırayla yapın."],
    body: () => <Checklist />,
  },
  "profile-setup": {
    id: "profile-setup",
    title: ["About you", "Sizi tanıyalım"],
    form: [
      text("name", ["Name", "Ad"], { autoComplete: "name" }),
      {
        name: "role",
        type: "select",
        label: ["What do you do?", "Ne yapıyorsunuz?"],
        placeholder: ["Select", "Seçin"],
        options: [
          { value: "dev", label: ["Development", "Yazılım"] },
          { value: "design", label: ["Design", "Tasarım"] },
          { value: "research", label: ["Research", "Araştırma"] },
          { value: "other", label: ["Something else", "Başka bir şey"] },
        ],
      },
    ],
  },
  "organization-setup": {
    id: "organization-setup",
    title: ["Your organization", "Kuruluşunuz"],
    form: [
      text("org", ["Organization name", "Kuruluş adı"], { autoComplete: "organization" }),
      {
        name: "size",
        type: "select",
        label: ["Team size", "Ekip büyüklüğü"],
        placeholder: ["Select", "Seçin"],
        options: ["1", "2–10", "11–50", "50+"].map((v) => ({ value: v, label: v })),
      },
    ],
  },
  "workspace-setup": {
    id: "workspace-setup",
    title: ["Create a workspace", "Çalışma alanı oluşturun"],
    description: ["A workspace is a folder on this device.", "Çalışma alanı bu cihazdaki bir klasördür."],
    form: [
      text("name", ["Workspace name", "Çalışma alanı adı"], {
        validate: (v) =>
          /[\\/:*?"<>|]/.test(v)
            ? ['Use a name without / \\ : * ? " < > |', '/ \\ : * ? " < > | içermeyen bir ad kullanın']
            : undefined,
      }),
      text("location", ["Location", "Konum"], { value: "~/Documents" }),
    ],
  },
  "permission-setup": {
    id: "permission-setup",
    title: ["Permissions", "İzinler"],
    description: ["You can change these later.", "Bunları sonra değiştirebilirsiniz."],
    optional: true,
    body: () => <Permissions />,
  },
  "theme-selection": {
    id: "theme-selection",
    title: ["Choose a theme", "Tema seçin"],
    optional: true,
    body: () => <ThemeChoice />,
  },
  "language-selection": {
    id: "language-selection",
    title: ["Choose a language", "Dil seçin"],
    body: () => <LanguageChoice />,
  },
  "device-setup": {
    id: "device-setup",
    title: ["Audio devices", "Ses aygıtları"],
    description: ["Allow access to see device names.", "Aygıt adlarını görmek için erişime izin verin."],
    optional: true,
    body: () => <Devices />,
  },
  "import-data": {
    id: "import-data",
    title: ["Bring your data", "Verilerinizi getirin"],
    description: [
      "Markdown, text, JSON or CSV. Originals are not changed.",
      "Markdown, metin, JSON ya da CSV. Asıl dosyalar değişmez.",
    ],
    optional: true,
    body: (p) => <Import {...p} />,
  },
  "setup-complete": {
    id: "setup-complete",
    title: ["Everything is ready", "Her şey hazır"],
    description: [
      "Press Ctrl+K any time to find a command.",
      "İstediğiniz an Ctrl+K ile komut bulabilirsiniz.",
    ],
    body: () => <CheckIcon className="text-success mx-auto size-6" />,
  },
} satisfies Record<string, Step>
export type OnboardingStepId = keyof typeof onboardingSteps

/** Any ordered selection of steps. Going back keeps form progress on the parent through `onStepData`. */
export function OnboardingFlow({
  steps,
  onFinish,
  onStepData,
}: {
  steps: OnboardingStepId[]
  onFinish?: () => void
  onStepData?: (step: string, data: Record<string, string | boolean>) => void
}) {
  const x = useText()
  const [index, setIndex] = React.useState(0)
  const [saved, setSaved] = React.useState<Record<string, Record<string, string | boolean>>>({})
  const step: Step = onboardingSteps[steps[index]!]
  const last = index === steps.length - 1
  const next = () => (last ? onFinish?.() : setIndex(index + 1))
  return (
    <CenteredFormLayout className="[&>div]:max-w-md">
      {steps.length > 1 && (
        <div className="mb-8 flex items-center gap-3">
          <Progress
            aria-label={x(["Setup progress", "Kurulum ilerlemesi"])}
            value={((index + 1) / steps.length) * 100}
            className="flex-1"
          />
          <span className="text-muted-foreground text-xs tabular-nums">
            {index + 1}/{steps.length}
          </span>
        </div>
      )}
      <div key={step.id} className="grid gap-5">
        <div className="grid gap-1 text-center">
          <Text variant="title">{x(step.title)}</Text>
          {step.description && <p className="text-muted-foreground text-pretty">{x(step.description)}</p>}
        </div>
        {step.form ? (
          <SchemaForm
            fields={step.form.map((f) => ({ ...f, value: saved[step.id]?.[f.name] ?? f.value }))}
            submitLabel={last ? ["Finish", "Bitir"] : ["Continue", "Devam et"]}
            onSubmit={(v) => {
              setSaved({ ...saved, [step.id]: v })
              onStepData?.(step.id, v)
              next()
            }}
          />
        ) : (
          <>
            {step.body?.({ next })}
            <Button className="w-full" onClick={next}>
              {x(
                last
                  ? ["Open the app", "Uygulamayı aç"]
                  : index === 0 && steps.length > 1
                    ? ["Get started", "Başla"]
                    : ["Continue", "Devam et"],
              )}
            </Button>
          </>
        )}
        <div className="flex justify-center gap-2">
          {index > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setIndex(index - 1)}>
              {x(["Back", "Geri"])}
            </Button>
          )}
          {step.optional && !last && (
            <Button variant="ghost" size="sm" onClick={next}>
              {x(["Skip", "Atla"])}
            </Button>
          )}
        </div>
      </div>
    </CenteredFormLayout>
  )
}
const all = Object.keys(onboardingSteps) as OnboardingStepId[]
export const pages = {
  ...Object.fromEntries(all.map((id) => [id, () => <OnboardingFlow steps={[id]} />])),
  "first-run-wizard": () => (
    <OnboardingFlow
      steps={[
        "welcome",
        "language-selection",
        "theme-selection",
        "profile-setup",
        "workspace-setup",
        "permission-setup",
        "setup-complete",
      ]}
    />
  ),
}
