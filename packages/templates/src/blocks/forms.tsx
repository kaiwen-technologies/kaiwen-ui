"use client"

import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Checkbox,
  cn,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  Switch,
  Textarea,
} from "@kaiwen-ui/web"
import { useLocale, useT } from "@kaiwen-ui/core"
import { EyeIcon, EyeOffIcon, SearchIcon, UploadIcon, XIcon } from "lucide-react"
import * as React from "react"
import { useText, type L } from "../text.ts"

export type FormValues = Record<string, string | boolean>
export interface FormFieldSpec {
  name: string
  label: L
  type?:
    | "text"
    | "email"
    | "password"
    | "tel"
    | "url"
    | "number"
    | "textarea"
    | "select"
    | "checkbox"
    | "switch"
    | "otp"
  placeholder?: L | string
  description?: L
  options?: { value: string; label: L | string }[]
  required?: boolean
  autoComplete?: string
  /** Characters for `otp`. */
  length?: number
  value?: string | boolean
  /** Return a message to reject the value. */
  validate?: (value: string, all: FormValues) => L | undefined
}
export type SubmitResult = void | { error: L } | { fieldErrors: Record<string, L> }
export interface SchemaFormProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  fields: FormFieldSpec[]
  submitLabel: L
  onSubmit: (values: FormValues) => SubmitResult | Promise<SubmitResult>
  /** Shown between the fields and the submit button. */
  extra?: React.ReactNode
  secondary?: React.ReactNode
  fullWidth?: boolean
}
const required: L = ["This field is required.", "Bu alan zorunlu."]
const email: L = ["Enter a valid email address.", "Geçerli bir e-posta adresi girin."]

/** Validates one field with the rules every Kaiwen form shares. Exported for reuse in custom forms. */
export function validateField(field: FormFieldSpec, values: FormValues): L | undefined {
  const value = values[field.name]
  if (field.required && (value === "" || value === false || value === undefined)) return required
  if (typeof value !== "string" || !value) return undefined
  if (field.type === "email" && !/^\S+@\S+\.\S+$/.test(value)) return email
  if (field.type === "otp" && value.length < (field.length ?? 6))
    return ["Enter the full code.", "Kodun tamamını girin."]
  return field.validate?.(value, values)
}

/**
 * Form described by data. Fields validate on submit, then live; the first invalid field receives focus;
 * a failed submit keeps everything the user typed.
 */
export function SchemaForm({
  fields,
  submitLabel,
  onSubmit,
  extra,
  secondary,
  fullWidth = true,
  className,
  ...props
}: SchemaFormProps) {
  const x = useText()
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  const [values, setValues] = React.useState<FormValues>(() =>
    Object.fromEntries(
      fields.map((f) => [f.name, f.value ?? (f.type === "checkbox" || f.type === "switch" ? false : "")]),
    ),
  )
  const [submitted, setSubmitted] = React.useState(false)
  const [server, setServer] = React.useState<{ error?: L; fieldErrors?: Record<string, L> }>({})
  const [busy, setBusy] = React.useState(false)
  const errors: Record<string, L | undefined> = Object.fromEntries(
    fields.map((f) => [
      f.name,
      server.fieldErrors?.[f.name] ?? (submitted ? validateField(f, values) : undefined),
    ]),
  )
  const set = (name: string, value: string | boolean) => {
    setValues((v) => ({ ...v, [name]: value }))
    if (server.error || server.fieldErrors) setServer({})
  }
  const focusField = (name?: string) =>
    name && form.current?.querySelector<HTMLElement>(`[data-field="${CSS.escape(name)}"]`)?.focus()
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    setSubmitted(true)
    const invalid = fields.find((f) => validateField(f, values))
    if (invalid) return focusField(invalid.name)
    setBusy(true)
    setServer({})
    try {
      const result = await onSubmit(values)
      if (result && "error" in result) setServer({ error: result.error })
      else if (result) {
        setServer(result)
        focusField(Object.keys(result.fieldErrors)[0])
      }
    } catch {
      setServer({
        error: [
          "Something went wrong. Your input is still here; please try again.",
          "Bir sorun oluştu. Yazdıklarınız duruyor; lütfen yeniden deneyin.",
        ],
      })
    } finally {
      setBusy(false)
    }
  }
  const control = (f: FormFieldSpec) => {
    const error = errors[f.name]
    const common = {
      id: `${id}-${f.name}`,
      "data-field": f.name,
      "aria-invalid": !!error || undefined,
      "aria-required": f.required || undefined,
      "aria-describedby": error
        ? `${id}-${f.name}-error`
        : f.description
          ? `${id}-${f.name}-hint`
          : undefined,
    }
    const value = values[f.name]
    const text = {
      ...common,
      value: String(value),
      placeholder: f.placeholder && x(f.placeholder),
      autoComplete: f.autoComplete,
    }
    switch (f.type) {
      case "textarea":
        return <Textarea {...text} rows={4} onChange={(e) => set(f.name, e.target.value)} />
      case "checkbox":
        return <Checkbox {...common} checked={!!value} onCheckedChange={(v) => set(f.name, !!v)} />
      case "switch":
        return <Switch {...common} checked={!!value} onCheckedChange={(v) => set(f.name, v)} />
      case "select":
        return (
          <Select value={String(value)} onValueChange={(v) => set(f.name, v)}>
            <SelectTrigger {...common} className="w-full">
              <SelectValue placeholder={f.placeholder && x(f.placeholder)} />
            </SelectTrigger>
            <SelectContent>
              {f.options?.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {x(o.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      case "password":
        return <PasswordInput {...text} onChange={(e) => set(f.name, e.target.value)} />
      case "otp":
        return (
          <InputOTP
            {...common}
            maxLength={f.length ?? 6}
            value={String(value)}
            autoComplete="one-time-code"
            onChange={(v) => set(f.name, v)}
          >
            <InputOTPGroup>
              {Array.from({ length: f.length ?? 6 }, (_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        )
      default:
        return <Input {...text} type={f.type ?? "text"} onChange={(e) => set(f.name, e.target.value)} />
    }
  }
  return (
    <form
      ref={form}
      noValidate
      onSubmit={(e) => void submit(e)}
      aria-busy={busy}
      className={cn("text-start", className)}
      {...props}
    >
      <FieldGroup>
        {server.error && (
          <Alert variant="destructive">
            <AlertDescription>{x(server.error)}</AlertDescription>
          </Alert>
        )}
        {fields.map((f) => {
          const inline = f.type === "checkbox" || f.type === "switch"
          const label = <FieldLabel htmlFor={`${id}-${f.name}`}>{x(f.label)}</FieldLabel>
          return (
            <Field
              key={f.name}
              orientation={inline ? "horizontal" : "vertical"}
              data-invalid={!!errors[f.name] || undefined}
            >
              {inline ? (
                <>
                  {control(f)}
                  {label}
                </>
              ) : (
                <>
                  {label}
                  {control(f)}
                </>
              )}
              {f.description && !errors[f.name] && (
                <FieldDescription id={`${id}-${f.name}-hint`}>{x(f.description)}</FieldDescription>
              )}
              {errors[f.name] && <FieldError id={`${id}-${f.name}-error`}>{x(errors[f.name]!)}</FieldError>}
            </Field>
          )
        })}
        {extra}
        <div className={cn("flex gap-2", fullWidth && "flex-col")}>
          <Button type="submit" disabled={busy} className={cn(fullWidth && "w-full")}>
            {busy && <Spinner />}
            {x(submitLabel)}
          </Button>
          {secondary}
        </div>
      </FieldGroup>
    </form>
  )
}
export function PasswordInput({
  className,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupInput>, "type">) {
  const x = useText()
  const [shown, setShown] = React.useState(false)
  return (
    <InputGroup className={className}>
      <InputGroupInput {...props} type={shown ? "text" : "password"} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={x(shown ? ["Hide password", "Parolayı gizle"] : ["Show password", "Parolayı göster"])}
          onClick={() => setShown(!shown)}
        >
          {shown ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

const f = {
  email: {
    name: "email",
    label: ["Email", "E-posta"],
    type: "email",
    required: true,
    autoComplete: "username",
    placeholder: "name@example.com",
  },
  password: {
    name: "password",
    label: ["Password", "Parola"],
    type: "password",
    required: true,
    autoComplete: "current-password",
  },
  name: { name: "name", label: ["Full name", "Ad soyad"], required: true, autoComplete: "name" },
  newPassword: {
    name: "password",
    label: ["New password", "Yeni parola"],
    type: "password",
    required: true,
    autoComplete: "new-password",
    description: ["Use at least 12 characters.", "En az 12 karakter kullanın."],
    validate: (v) =>
      v.length < 12 ? ["Use at least 12 characters.", "En az 12 karakter kullanın."] : undefined,
  },
  confirm: {
    name: "confirm",
    label: ["Repeat password", "Parola tekrarı"],
    type: "password",
    required: true,
    autoComplete: "new-password",
    validate: (v, all) =>
      v !== all.password ? ["The passwords do not match.", "Parolalar eşleşmiyor."] : undefined,
  },
} satisfies Record<string, FormFieldSpec>
export const authFields: Record<keyof typeof f, FormFieldSpec> = f

type Preset = Pick<SchemaFormProps, "onSubmit" | "extra" | "secondary" | "className">
export const LoginForm = (p: Preset) => (
  <SchemaForm
    fields={[
      f.email,
      f.password,
      { name: "remember", type: "checkbox", label: ["Keep me signed in", "Oturumu açık tut"] },
    ]}
    submitLabel={["Sign in", "Giriş yap"]}
    {...p}
  />
)
export const RegistrationForm = (p: Preset) => (
  <SchemaForm
    fields={[
      f.name,
      f.email,
      { ...f.newPassword, label: f.password.label },
      {
        name: "terms",
        type: "checkbox",
        required: true,
        label: ["I accept the terms", "Koşulları kabul ediyorum"],
      },
    ]}
    submitLabel={["Create account", "Hesap oluştur"]}
    {...p}
  />
)
export const PasswordForm = (p: Preset) => (
  <SchemaForm fields={[f.newPassword, f.confirm]} submitLabel={["Save password", "Parolayı kaydet"]} {...p} />
)
export const OtpForm = ({ length = 6, ...p }: Preset & { length?: number }) => (
  <SchemaForm
    fields={[
      { name: "code", type: "otp", length, required: true, label: ["Verification code", "Doğrulama kodu"] },
    ]}
    submitLabel={["Verify", "Doğrula"]}
    {...p}
  />
)
export const ProfileForm = ({ values = {}, ...p }: Preset & { values?: FormValues }) => (
  <SchemaForm
    fullWidth={false}
    fields={[
      { ...f.name, value: values.name },
      { ...f.email, value: values.email, autoComplete: "email" },
      { name: "bio", type: "textarea", label: ["About", "Hakkında"], value: values.bio },
    ]}
    submitLabel={["Save profile", "Profili kaydet"]}
    {...p}
  />
)
/** Any group of settings that must be saved together. Single settings should save immediately instead. */
export const SettingsForm = (p: Preset & { fields: FormFieldSpec[] }) => (
  <SchemaForm fullWidth={false} submitLabel={["Save changes", "Değişiklikleri kaydet"]} {...p} />
)
export const ApiKeyForm = (p: Preset & { providers: { value: string; label: string }[] }) => (
  <SchemaForm
    fullWidth={false}
    submitLabel={["Add key", "Anahtar ekle"]}
    fields={[
      {
        name: "provider",
        type: "select",
        required: true,
        label: ["Provider", "Sağlayıcı"],
        options: p.providers,
        placeholder: ["Select a provider", "Sağlayıcı seçin"],
      },
      {
        name: "name",
        required: true,
        label: ["Name", "Ad"],
        placeholder: ["Personal key", "Kişisel anahtar"],
      },
      {
        name: "key",
        type: "password",
        required: true,
        autoComplete: "off",
        label: ["Secret key", "Gizli anahtar"],
        description: [
          "Stored by your app. Only the last four characters are shown again.",
          "Uygulamanız saklar. Yalnızca son dört karakteri yeniden gösterilir.",
        ],
      },
    ]}
    onSubmit={p.onSubmit}
  />
)
export function SearchForm({
  value,
  onValueChange,
  onSubmit,
  placeholder,
  className,
}: {
  value: string
  onValueChange: (v: string) => void
  onSubmit?: (v: string) => void
  placeholder?: string
  className?: string
}) {
  const t = useT()
  const label = placeholder ?? t("common.search")
  return (
    <form
      role="search"
      aria-label={label}
      className={className}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.(value)
      }}
    >
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          className="[&::-webkit-search-cancel-button]:hidden"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder={label}
          aria-label={label}
        />
        {value && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label={t("common.clear")} onClick={() => onValueChange("")}>
              <XIcon />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </form>
  )
}
export interface FilterSpec {
  id: string
  label: L
  options: { value: string; label: L | string }[]
}
/** Dropdown filters plus removable badges for what is active. */
export function FilterForm({
  filters,
  value,
  onValueChange,
  className,
}: {
  filters: FilterSpec[]
  value: Record<string, string>
  onValueChange: (v: Record<string, string>) => void
  className?: string
}) {
  const x = useText()
  const t = useT()
  const without = (id: string) =>
    onValueChange(Object.fromEntries(Object.entries(value).filter(([k]) => k !== id)))
  const active = filters.filter((s) => value[s.id])
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {filters.map((s) => (
        <Select
          key={s.id}
          value={value[s.id] ?? ""}
          onValueChange={(v) => onValueChange({ ...value, [s.id]: v })}
        >
          <SelectTrigger size="sm" aria-label={x(s.label)}>
            <SelectValue placeholder={x(s.label)} />
          </SelectTrigger>
          <SelectContent>
            {s.options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {x(o.label)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      {active.map((s) => (
        <Badge key={s.id} variant="secondary">
          {x(s.options.find((o) => o.value === value[s.id])?.label ?? "")}
          <button
            type="button"
            aria-label={`${t("common.remove")}: ${x(s.label)}`}
            className="focus-visible:ring-ring rounded-xs outline-none focus-visible:ring-1"
            onClick={() => without(s.id)}
          >
            <XIcon className="size-3" />
          </button>
        </Badge>
      ))}
      {active.length > 1 && (
        <Button variant="ghost" size="sm" onClick={() => onValueChange({})}>
          {t("common.clear")}
        </Button>
      )}
    </div>
  )
}
/** Drop zone and picker with type and size checks. The parent owns the upload. */
export function FileUploadForm({
  accept,
  maxBytes = 25_000_000,
  multiple = true,
  onFiles,
  className,
}: {
  accept?: string
  maxBytes?: number
  multiple?: boolean
  onFiles: (files: File[]) => void
  className?: string
}) {
  const x = useText()
  const { fileSize } = useLocale()
  const input = React.useRef<HTMLInputElement>(null)
  const [over, setOver] = React.useState(false)
  const [error, setError] = React.useState<string>()
  const ok = (file: File) =>
    !accept ||
    accept.split(",").some((a) => {
      const p = a.trim()
      return p.startsWith(".")
        ? file.name.toLowerCase().endsWith(p)
        : p.endsWith("/*")
          ? file.type.startsWith(p.slice(0, -1))
          : file.type === p
    })
  function take(list: FileList | null) {
    const files = [...(list ?? [])].slice(0, multiple ? undefined : 1)
    const bad = files.find((file) => !ok(file) || file.size > maxBytes)
    setError(
      bad &&
        (ok(bad)
          ? x([
              `${bad.name} is larger than ${fileSize(maxBytes)}.`,
              `${bad.name}, ${fileSize(maxBytes)} sınırını aşıyor.`,
            ])
          : x([`${bad.name} has an unsupported type.`, `${bad.name} desteklenmeyen bir türde.`])),
    )
    const good = files.filter((file) => ok(file) && file.size <= maxBytes)
    if (good.length) onFiles(good)
  }
  return (
    <div className={className}>
      <div
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          take(e.dataTransfer.files)
        }}
        className="border-input data-over:border-ring data-over:bg-accent flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center"
      >
        <UploadIcon className="text-muted-foreground size-5" />
        <p>{x(["Drop files here", "Dosyaları buraya bırakın"])}</p>
        <Button variant="outline" size="sm" onClick={() => input.current?.click()}>
          {x(["Choose files", "Dosya seç"])}
        </Button>
        <p className="text-muted-foreground text-xs">
          {x([`Up to ${fileSize(maxBytes)} each`, `Dosya başına en çok ${fileSize(maxBytes)}`])}
        </p>
        <input
          ref={input}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            take(e.target.files)
            e.target.value = ""
          }}
        />
      </div>
      {error && (
        <p role="alert" className="text-destructive mt-2 text-xs">
          {error}
        </p>
      )}
    </div>
  )
}
