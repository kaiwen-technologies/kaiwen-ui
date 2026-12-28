"use client"

import {
  Avatar,
  AvatarFallback,
  Button,
  CopyButton,
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
  Text,
} from "@kaiwen-ui/web"
import { useLocale } from "@kaiwen-ui/core"
import { CheckIcon, FingerprintIcon, KeyRoundIcon, PlusIcon, ShieldOffIcon } from "lucide-react"
import * as React from "react"
import {
  authFields,
  SchemaForm,
  type FormFieldSpec,
  type FormValues,
  type SubmitResult,
} from "../blocks/forms.tsx"
import { initials } from "../blocks/navigation.tsx"
import { AuthenticationLayout, FloatingWindowLayout, SplitScreenLayout } from "../layouts.tsx"
import { people, wait } from "../data.ts"
import { useText, type L } from "../text.ts"

export interface AuthPageProps {
  variant?: "centered" | "split" | "compact"
  /** Your authentication call. The default only simulates one: "error" in the first field fails, everything else passes. */
  onSubmit?: (values: FormValues) => SubmitResult | Promise<SubmitResult>
  /** Called by links and secondary buttons with the id of the target page. */
  onNavigate?: (page: string) => void
  brand?: React.ReactNode
}
interface AuthSpec {
  title: L
  description?: L
  fields?: FormFieldSpec[]
  submit?: L
  success?: { title: L; description: L }
  links?: { to: string; label: L }[]
  social?: boolean
  passkey?: L
  resend?: boolean
  body?: (props: AuthPageProps & { done: () => void }) => React.ReactNode
}
const code: FormFieldSpec = {
  name: "code",
  type: "otp",
  required: true,
  label: ["Verification code", "Doğrulama kodu"],
  description: ["Try 123456 in this demo.", "Bu demoda 123456 deneyin."],
}
const back = { to: "sign-in", label: ["Back to sign in", "Girişe dön"] as L }
const sent: AuthSpec["success"] = {
  title: ["Check your inbox", "Gelen kutunuzu kontrol edin"],
  description: [
    "If the address has an account, a link is on its way. It works for 15 minutes.",
    "Bu adrese ait bir hesap varsa bağlantı yolda. 15 dakika geçerlidir.",
  ],
}

const demoSubmit = async (values: FormValues): Promise<SubmitResult> => {
  await wait(500)
  if (String(Object.values(values)[0]).includes("error"))
    return {
      error: [
        "The server did not accept this. Check your details and try again.",
        "Sunucu bunu kabul etmedi. Bilgilerinizi kontrol edip yeniden deneyin.",
      ],
    }
  if ("code" in values && values.code !== "123456" && values.code !== "ABCD-1234")
    return {
      fieldErrors: { code: ["This code is wrong or has expired.", "Bu kod yanlış ya da süresi dolmuş."] },
    }
}

export const authSpecs = {
  "sign-in": {
    title: ["Sign in", "Giriş yap"],
    fields: [authFields.email, authFields.password],
    submit: ["Sign in", "Giriş yap"],
    links: [
      { to: "forgot-password", label: ["Forgot password?", "Parolanızı mı unuttunuz?"] },
      { to: "sign-up", label: ["Create an account", "Hesap oluştur"] },
    ],
  },
  "sign-up": {
    title: ["Create your account", "Hesabınızı oluşturun"],
    fields: [
      authFields.name,
      authFields.email,
      { ...authFields.newPassword, label: authFields.password.label },
      {
        name: "terms",
        type: "checkbox",
        required: true,
        label: ["I accept the terms", "Koşulları kabul ediyorum"],
      },
    ],
    submit: ["Create account", "Hesap oluştur"],
    links: [{ to: "sign-in", label: ["I already have an account", "Zaten hesabım var"] }],
    success: {
      title: ["Account created", "Hesap oluşturuldu"],
      description: ["Confirm your email address to finish.", "Bitirmek için e-posta adresinizi doğrulayın."],
    },
  },
  "social-sign-in": {
    title: ["Sign in", "Giriş yap"],
    description: ["Choose an account you already use.", "Zaten kullandığınız bir hesap seçin."],
    social: true,
    links: [{ to: "sign-in", label: ["Use email instead", "E-posta ile devam et"] }],
  },
  "passwordless-sign-in": {
    title: ["Sign in without a password", "Parolasız giriş"],
    description: [
      "We send a one-time code to your email.",
      "E-postanıza tek kullanımlık bir kod göndeririz.",
    ],
    fields: [authFields.email],
    submit: ["Send code", "Kod gönder"],
    links: [{ to: "sign-in", label: ["Use a password", "Parola kullan"] }],
    success: {
      title: ["Code sent", "Kod gönderildi"],
      description: ["Enter the six digits from the email.", "E-postadaki altı haneyi girin."],
    },
  },
  "magic-link": {
    title: ["Email me a link", "Bana bağlantı gönder"],
    fields: [authFields.email],
    submit: ["Send link", "Bağlantı gönder"],
    success: sent,
    links: [back],
    resend: true,
  },
  "forgot-password": {
    title: ["Reset your password", "Parolanızı sıfırlayın"],
    description: ["Enter the email of your account.", "Hesabınızın e-posta adresini girin."],
    fields: [authFields.email],
    submit: ["Send reset link", "Sıfırlama bağlantısı gönder"],
    success: sent,
    links: [back],
    resend: true,
  },
  "reset-password": {
    title: ["Choose a new password", "Yeni parola belirleyin"],
    fields: [authFields.newPassword, authFields.confirm],
    submit: ["Save password", "Parolayı kaydet"],
    success: {
      title: ["Password changed", "Parola değiştirildi"],
      description: ["Other devices were signed out.", "Diğer cihazlardaki oturumlar kapatıldı."],
    },
    links: [back],
  },
  "email-verification": {
    title: ["Confirm your email", "E-postanızı doğrulayın"],
    description: ["We sent a code to deniz@example.com.", "deniz@example.com adresine bir kod gönderdik."],
    fields: [code],
    submit: ["Confirm", "Doğrula"],
    resend: true,
    success: {
      title: ["Email confirmed", "E-posta doğrulandı"],
      description: ["You can continue.", "Devam edebilirsiniz."],
    },
  },
  "phone-verification": {
    title: ["Confirm your phone", "Telefonunuzu doğrulayın"],
    fields: [
      {
        name: "phone",
        type: "tel",
        required: true,
        autoComplete: "tel",
        label: ["Phone number", "Telefon numarası"],
        placeholder: "+90 555 000 00 00",
        validate: (v) =>
          /^\+?[\d\s()-]{8,}$/.test(v)
            ? undefined
            : ["Enter a valid phone number.", "Geçerli bir telefon numarası girin."],
      },
    ],
    submit: ["Text me a code", "SMS ile kod gönder"],
    success: {
      title: ["Code sent", "Kod gönderildi"],
      description: ["Standard message rates may apply.", "Operatör ücretleri uygulanabilir."],
    },
  },
  "otp-verification": {
    title: ["Enter the code", "Kodu girin"],
    fields: [code],
    submit: ["Verify", "Doğrula"],
    resend: true,
    success: { title: ["Verified", "Doğrulandı"], description: ["You are signed in.", "Giriş yaptınız."] },
  },
  "two-factor-setup": {
    title: ["Set up two-step sign-in", "İki adımlı girişi kurun"],
    description: [
      "Add this key to your authenticator app, then enter the code it shows.",
      "Bu anahtarı kimlik doğrulama uygulamanıza ekleyin, ardından gösterdiği kodu girin.",
    ],
    body: () => <SecretKey />,
    fields: [code],
    submit: ["Turn on", "Aç"],
    success: {
      title: ["Two-step sign-in is on", "İki adımlı giriş açık"],
      description: ["Save your recovery codes next.", "Sırada kurtarma kodlarınızı kaydetmek var."],
    },
  },
  "two-factor-challenge": {
    title: ["Two-step sign-in", "İki adımlı giriş"],
    description: [
      "Enter the code from your authenticator app.",
      "Kimlik doğrulama uygulamanızdaki kodu girin.",
    ],
    fields: [code],
    submit: ["Continue", "Devam et"],
    links: [{ to: "recovery-codes", label: ["Use a recovery code", "Kurtarma kodu kullan"] }],
  },
  "recovery-codes": {
    title: ["Recovery codes", "Kurtarma kodları"],
    description: [
      "Each code works once. Keep them somewhere safe.",
      "Her kod bir kez kullanılır. Güvenli bir yerde saklayın.",
    ],
    body: (p) => <RecoveryCodes {...p} />,
  },
  "passkey-sign-in": {
    title: ["Sign in with a passkey", "Geçiş anahtarıyla giriş"],
    description: [
      "Use your fingerprint, face or screen lock.",
      "Parmak izinizi, yüzünüzü ya da ekran kilidinizi kullanın.",
    ],
    passkey: ["Continue with passkey", "Geçiş anahtarıyla devam et"],
    links: [{ to: "sign-in", label: ["Use a password", "Parola kullan"] }],
    success: {
      title: ["Signed in", "Giriş yapıldı"],
      description: ["Welcome back.", "Yeniden hoş geldiniz."],
    },
  },
  "passkey-setup": {
    title: ["Create a passkey", "Geçiş anahtarı oluştur"],
    description: [
      "Passkeys cannot be guessed, reused or phished.",
      "Geçiş anahtarları tahmin edilemez, yeniden kullanılamaz, kimlik avına düşmez.",
    ],
    passkey: ["Create passkey", "Geçiş anahtarı oluştur"],
    links: [{ to: "sign-in", label: ["Not now", "Şimdi değil"] }],
    success: {
      title: ["Passkey created", "Geçiş anahtarı oluşturuldu"],
      description: ["Use it next time you sign in.", "Bir sonraki girişinizde kullanın."],
    },
  },
  "lock-screen": {
    title: ["Locked", "Kilitli"],
    body: () => <LockedAccount />,
    fields: [authFields.password],
    submit: ["Unlock", "Kilidi aç"],
    links: [{ to: "account-switcher", label: ["Switch account", "Hesap değiştir"] }],
  },
  "session-expired": {
    title: ["Your session ended", "Oturumunuz sona erdi"],
    description: [
      "Sign in again to continue where you left off. Unsaved text is kept on this device.",
      "Kaldığınız yerden devam etmek için yeniden giriş yapın. Kaydedilmemiş metin bu cihazda duruyor.",
    ],
    fields: [authFields.password],
    submit: ["Sign in", "Giriş yap"],
  },
  "account-switcher": {
    title: ["Choose an account", "Bir hesap seçin"],
    body: (p) => <AccountList {...p} />,
  },
  "invitation-acceptance": {
    title: ["Maya invited you", "Maya sizi davet etti"],
    description: [
      "Create an account to open the shared project “Field notes”.",
      "Paylaşılan “Saha notları” projesini açmak için hesap oluşturun.",
    ],
    fields: [authFields.name, { ...authFields.newPassword, label: authFields.password.label }],
    submit: ["Accept invitation", "Daveti kabul et"],
    success: {
      title: ["Invitation accepted", "Davet kabul edildi"],
      description: ["The project is now in your sidebar.", "Proje artık kenar çubuğunuzda."],
    },
  },
  "organization-invitation": {
    title: ["Join Northwind Labs", "Northwind Labs'e katılın"],
    description: [
      "You will join as an editor. Members can see your name and email.",
      "Düzenleyici olarak katılacaksınız. Üyeler adınızı ve e-postanızı görebilir.",
    ],
    body: (p) => <Decision {...p} />,
    success: {
      title: ["You joined Northwind Labs", "Northwind Labs'e katıldınız"],
      description: [
        "Switch between organizations from the workspace menu.",
        "Kuruluşlar arasında çalışma alanı menüsünden geçiş yapın.",
      ],
    },
  },
  "access-denied": {
    title: ["You do not have access", "Erişiminiz yok"],
    description: [
      "Ask the owner to add deniz@example.com, or switch accounts.",
      "Sahibinden deniz@example.com adresini eklemesini isteyin ya da hesap değiştirin.",
    ],
    body: () => <ShieldOffIcon className="text-muted-foreground mx-auto size-6" />,
    fields: [{ name: "message", type: "textarea", label: ["Message to the owner", "Sahibine mesaj"] }],
    submit: ["Request access", "Erişim iste"],
    success: {
      title: ["Request sent", "İstek gönderildi"],
      description: ["You get an email once someone answers.", "Yanıt geldiğinde e-posta alırsınız."],
    },
    links: [{ to: "account-switcher", label: ["Switch account", "Hesap değiştir"] }],
  },
  "account-recovery": {
    title: ["Recover your account", "Hesabınızı kurtarın"],
    description: [
      "Use one of the recovery codes you saved.",
      "Kaydettiğiniz kurtarma kodlarından birini kullanın.",
    ],
    fields: [
      authFields.email,
      {
        name: "code",
        required: true,
        label: ["Recovery code", "Kurtarma kodu"],
        placeholder: "ABCD-1234",
        autoComplete: "off",
      },
    ],
    submit: ["Recover", "Kurtar"],
    success: {
      title: ["Identity confirmed", "Kimlik doğrulandı"],
      description: ["Choose a new password next.", "Sırada yeni parola belirlemek var."],
    },
    links: [back],
  },
} satisfies Record<string, AuthSpec>
export type AuthPageId = keyof typeof authSpecs

const secret = "JBSW Y3DP EHPK 3PXP"
function SecretKey() {
  return (
    <div className="bg-surface-recessed flex items-center gap-2 rounded-lg border px-3 py-2">
      <KeyRoundIcon className="text-muted-foreground size-4" />
      <code className="flex-1 font-mono text-sm">{secret}</code>
      <CopyButton value={secret.replaceAll(" ", "")} />
    </div>
  )
}
const codes = ["ABCD-1234", "KMRT-8820", "PLQX-4471", "VNBE-9036", "TYUI-1178", "GHJK-5520"]
function RecoveryCodes({ onNavigate }: AuthPageProps) {
  const x = useText()
  const save = () => {
    const url = URL.createObjectURL(new Blob([codes.join("\n")], { type: "text/plain" }))
    Object.assign(document.createElement("a"), { href: url, download: "recovery-codes.txt" }).click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="grid gap-3">
      <ul className="bg-surface-recessed grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg border p-3 font-mono text-sm">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={save}>
          {x(["Download", "İndir"])}
        </Button>
        <CopyButton value={codes.join("\n")} />
      </div>
      <Button onClick={() => onNavigate?.("done")}>{x(["I saved them", "Kaydettim"])}</Button>
    </div>
  )
}
function LockedAccount() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Avatar className="size-12">
        <AvatarFallback>{initials(people[0].name)}</AvatarFallback>
      </Avatar>
      <span className="font-medium">{people[0].name}</span>
    </div>
  )
}
function AccountList({ onNavigate }: AuthPageProps) {
  const x = useText()
  return (
    <div className="grid gap-1">
      {people.slice(0, 3).map((p) => (
        <Item key={p.id} asChild size="sm" variant="outline">
          <button type="button" className="text-start" onClick={() => onNavigate?.("sign-in")}>
            <Avatar className="size-7">
              <AvatarFallback className="text-2xs">{initials(p.name)}</AvatarFallback>
            </Avatar>
            <ItemContent>
              <ItemTitle>{p.name}</ItemTitle>
              <ItemDescription>{p.email}</ItemDescription>
            </ItemContent>
          </button>
        </Item>
      ))}
      <Button variant="ghost" className="justify-start" onClick={() => onNavigate?.("sign-in")}>
        <PlusIcon />
        {x(["Add another account", "Başka hesap ekle"])}
      </Button>
    </div>
  )
}
function Decision({ done, onNavigate }: AuthPageProps & { done: () => void }) {
  const x = useText()
  return (
    <div className="flex gap-2">
      <Button className="flex-1" onClick={done}>
        {x(["Join", "Katıl"])}
      </Button>
      <Button variant="outline" className="flex-1" onClick={() => onNavigate?.("sign-in")}>
        {x(["Decline", "Reddet"])}
      </Button>
    </div>
  )
}
function Resend() {
  const x = useText()
  const { number } = useLocale()
  const [left, setLeft] = React.useState(0)
  React.useEffect(() => {
    if (!left) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return (
    <Button variant="link" size="sm" disabled={left > 0} onClick={() => setLeft(30)}>
      {left
        ? x([`Send again in ${number(left)} s`, `${number(left)} sn sonra yeniden gönder`])
        : x(["Send again", "Yeniden gönder"])}
    </Button>
  )
}

/** Every authentication page: one component, one specification per page. */
export function AuthPage({ page, ...props }: AuthPageProps & { page: AuthPageId }) {
  const spec: AuthSpec = authSpecs[page]
  const { variant = "centered", onSubmit = demoSubmit, onNavigate, brand } = props
  const x = useText()
  const [done, setDone] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const heading = React.useRef<HTMLDivElement>(null)
  const finish = () => {
    setDone(true)
    requestAnimationFrame(() => heading.current?.focus())
  }
  const provider = async () => {
    setBusy(true)
    try {
      await onSubmit({})
      finish()
    } finally {
      setBusy(false)
    }
  }
  const shown = done
    ? (spec.success ?? {
        title: ["Signed in", "Giriş yapıldı"] as L,
        description: ["Your app takes over from here.", "Buradan sonrasını uygulamanız devralır."] as L,
      })
    : spec
  const content = (
    <div className="grid gap-5">
      <div
        ref={heading}
        tabIndex={-1}
        className="grid gap-1 text-center outline-none"
        role={done ? "status" : undefined}
      >
        {done && <CheckIcon className="text-success mx-auto mb-1 size-6" />}
        <Text variant="heading" as="h1">
          {x(shown.title)}
        </Text>
        {shown.description && (
          <p className="text-muted-foreground text-sm text-pretty">{x(shown.description)}</p>
        )}
      </div>
      {!done && (
        <>
          {spec.body?.({ ...props, done: finish })}
          {spec.social && (
            <div className="grid gap-2">
              {["GitHub", "Google", "Microsoft"].map((name) => (
                <Button key={name} variant="outline" disabled={busy} onClick={() => void provider()}>
                  {x([`Continue with ${name}`, `${name} ile devam et`])}
                </Button>
              ))}
            </div>
          )}
          {spec.passkey && (
            <Button disabled={busy} aria-busy={busy} onClick={() => void provider()}>
              <FingerprintIcon />
              {x(spec.passkey)}
            </Button>
          )}
          {spec.fields && spec.submit && (
            <SchemaForm
              fields={spec.fields}
              submitLabel={spec.submit}
              onSubmit={async (v) => {
                const r = await onSubmit(v)
                if (!r) finish()
                return r
              }}
            />
          )}
        </>
      )}
      <div className="flex flex-wrap justify-center gap-x-3">
        {spec.resend && (done || spec.fields?.[0]?.type === "otp") && <Resend />}
        {done ? (
          <Button variant="link" size="sm" onClick={() => setDone(false)}>
            {x(["Start over", "Baştan başla"])}
          </Button>
        ) : (
          spec.links?.map((l) => (
            <Button key={l.to} variant="link" size="sm" onClick={() => onNavigate?.(l.to)}>
              {x(l.label)}
            </Button>
          ))
        )}
      </div>
    </div>
  )
  if (variant === "compact")
    return (
      <div className="flex size-full items-center justify-center p-4">
        <FloatingWindowLayout title={x(spec.title)} className="max-w-sm">
          {content}
        </FloatingWindowLayout>
      </div>
    )
  if (variant === "split")
    return (
      <SplitScreenLayout
        aside={
          <blockquote className="max-w-sm">
            <p className="text-lg leading-relaxed text-pretty">
              {x([
                "Your notes, recordings and agents in one quiet window.",
                "Notlarınız, kayıtlarınız ve ajanlarınız tek bir sakin pencerede.",
              ])}
            </p>
          </blockquote>
        }
      >
        {brand}
        {content}
      </SplitScreenLayout>
    )
  return <AuthenticationLayout brand={brand}>{content}</AuthenticationLayout>
}

/** Previewable page with a working navigation between auth pages. */
function Routed({ page: initial, variant }: { page: AuthPageId; variant?: AuthPageProps["variant"] }) {
  const [page, setPage] = React.useState(initial)
  return (
    <AuthPage
      key={page}
      page={page}
      variant={variant}
      onNavigate={(to) => setPage(to in authSpecs ? (to as AuthPageId) : "sign-in")}
    />
  )
}
const variants: Partial<Record<AuthPageId, AuthPageProps["variant"]>> = {
  "sign-up": "split",
  "lock-screen": "compact",
  "two-factor-setup": "split",
  "account-switcher": "compact",
  "invitation-acceptance": "split",
}
export const pages = Object.fromEntries(
  (Object.keys(authSpecs) as AuthPageId[]).map((id) => [
    id,
    () => <Routed page={id} variant={variants[id]} />,
  ]),
)
