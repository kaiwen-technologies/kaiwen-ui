import { useLocale, useText, type L } from "@kaiwen-ui/core"
import {
  BellIcon,
  CameraIcon,
  ChevronRightIcon,
  GlobeIcon,
  LockIcon,
  LogOutIcon,
  MicIcon,
  MoonIcon,
  SparklesIcon,
  UserIcon,
} from "lucide-react-native"
import * as React from "react"
import { View } from "react-native"
import { FormField, Picker, SegmentedControl } from "../mobile/forms.tsx"
import { ListItem, SettingsRow } from "../mobile/lists.tsx"
import { MediaPicker } from "../mobile/media.tsx"
import { ActionSheet } from "../mobile/overlays.tsx"
import { useTheme } from "../theme.tsx"
import { Avatar, AvatarFallback } from "../ui/avatar.tsx"
import { Button } from "../ui/button.tsx"
import { Checkbox } from "../ui/checkbox.tsx"
import { Icon } from "../ui/icon.tsx"
import { Input } from "../ui/input.tsx"
import { Label } from "../ui/label.tsx"
import { Progress } from "../ui/progress.tsx"
import { Text } from "../ui/text.tsx"
import { AuthenticationLayout, SettingsLayout, StandardScreen } from "./layouts.tsx"

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
type Errors = Partial<Record<string, L>>
function useSubmit() {
  const [errors, setErrors] = React.useState<Errors>({})
  const [busy, setBusy] = React.useState(false)
  const [done, setDone] = React.useState(false)
  const submit = async (next: Errors) => {
    setErrors(next)
    setDone(false)
    if (Object.values(next).some(Boolean)) return
    setBusy(true)
    await new Promise((r) => setTimeout(r, 600))
    setBusy(false)
    setDone(true)
  }
  return { errors, busy, done, submit }
}

export function LoginScreen() {
  const x = useText()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const { errors, busy, done, submit } = useSubmit()
  const send = () =>
    void submit({
      email: isEmail(email) ? undefined : ["Enter a valid email address.", "Geçerli bir e-posta girin."],
      password: password ? undefined : ["Enter your password.", "Parolanızı girin."],
    })
  return (
    <AuthenticationLayout
      title={x(["Sign in", "Giriş yap"])}
      description={x(["Continue where you left off.", "Kaldığınız yerden devam edin."])}
      footer={
        <Button variant="ghost">
          <Text>{x(["Create an account", "Hesap oluştur"])}</Text>
        </Button>
      }
    >
      <FormField label={x(["Email", "E-posta"])} error={errors.email && x(errors.email)}>
        <Input
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="next"
        />
      </FormField>
      <FormField label={x(["Password", "Parola"])} error={errors.password && x(errors.password)}>
        <Input
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={send}
        />
      </FormField>
      <Button onPress={send} disabled={busy} aria-busy={busy}>
        <Text>{x(["Sign in", "Giriş yap"])}</Text>
      </Button>
      <Text role="status" className="text-center text-sm text-muted-foreground">
        {done ? x(["Signed in.", "Giriş yapıldı."]) : ""}
      </Text>
    </AuthenticationLayout>
  )
}
export function RegisterScreen() {
  const x = useText()
  const [v, setV] = React.useState({ name: "", email: "", password: "", terms: false })
  const { errors, busy, done, submit } = useSubmit()
  const set = (key: keyof typeof v) => (value: string) => setV({ ...v, [key]: value })
  const send = () =>
    void submit({
      name: v.name.trim() ? undefined : ["Enter your name.", "Adınızı girin."],
      email: isEmail(v.email) ? undefined : ["Enter a valid email address.", "Geçerli bir e-posta girin."],
      password:
        v.password.length >= 8 ? undefined : ["Use at least 8 characters.", "En az 8 karakter kullanın."],
      terms: v.terms
        ? undefined
        : ["Accept the terms to continue.", "Devam etmek için koşulları kabul edin."],
    })
  return (
    <AuthenticationLayout title={x(["Create an account", "Hesap oluştur"])}>
      <FormField label={x(["Name", "Ad"])} error={errors.name && x(errors.name)}>
        <Input value={v.name} onChangeText={set("name")} autoComplete="name" textContentType="name" />
      </FormField>
      <FormField label={x(["Email", "E-posta"])} error={errors.email && x(errors.email)}>
        <Input
          value={v.email}
          onChangeText={set("email")}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
        />
      </FormField>
      <FormField
        label={x(["Password", "Parola"])}
        description={x(["At least 8 characters", "En az 8 karakter"])}
        error={errors.password && x(errors.password)}
      >
        <Input
          value={v.password}
          onChangeText={set("password")}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
        />
      </FormField>
      <View className="gap-1">
        <View className="min-h-11 flex-row items-center gap-3">
          <Checkbox
            aria-labelledby="terms"
            checked={v.terms}
            onCheckedChange={(terms) => setV({ ...v, terms })}
          />
          <Label nativeID="terms" className="flex-1" onPress={() => setV({ ...v, terms: !v.terms })}>
            {x(["I accept the terms of use", "Kullanım koşullarını kabul ediyorum"])}
          </Label>
        </View>
        {errors.terms && (
          <Text role="alert" className="text-xs text-destructive">
            {x(errors.terms)}
          </Text>
        )}
      </View>
      <Button onPress={send} disabled={busy} aria-busy={busy}>
        <Text>{x(["Create account", "Hesap oluştur"])}</Text>
      </Button>
      <Text role="status" className="text-center text-sm text-muted-foreground">
        {done ? x(["Check your inbox to confirm.", "Onaylamak için gelen kutunuza bakın."]) : ""}
      </Text>
    </AuthenticationLayout>
  )
}
const steps: { icon: typeof MicIcon; title: L; body: L }[] = [
  {
    icon: SparklesIcon,
    title: ["Ask anything", "Her şeyi sorun"],
    body: [
      "Answers use the notes and files you choose to share.",
      "Yanıtlar, paylaşmayı seçtiğiniz not ve dosyaları kullanır.",
    ],
  },
  {
    icon: MicIcon,
    title: ["Speak when typing is slow", "Yazmak yavaşsa konuşun"],
    body: [
      "We ask for the microphone the first time you press record.",
      "Mikrofon iznini kayda ilk bastığınızda isteriz.",
    ],
  },
  {
    icon: LockIcon,
    title: ["Your data stays yours", "Verileriniz size ait"],
    body: ["Export or delete everything from Settings.", "Ayarlar'dan her şeyi dışa aktarın ya da silin."],
  },
]
export function OnboardingScreen() {
  const x = useText()
  const [step, setStep] = React.useState(0)
  const [done, setDone] = React.useState(false)
  const s = steps[step]!
  return (
    <StandardScreen
      title={x(["Welcome", "Hoş geldiniz"])}
      onBack={step ? () => setStep(step - 1) : undefined}
      scroll={false}
      footer={
        <View className="gap-3 p-4">
          <Progress value={((step + 1) / steps.length) * 100} aria-label={x(["Progress", "İlerleme"])} />
          <Button onPress={() => (step < steps.length - 1 ? setStep(step + 1) : setDone(true))}>
            <Text>{step < steps.length - 1 ? x(["Next", "İleri"]) : x(["Start", "Başla"])}</Text>
          </Button>
          <Button variant="ghost" onPress={() => setDone(true)}>
            <Text>{x(["Skip", "Atla"])}</Text>
          </Button>
        </View>
      }
    >
      <View className="flex-1 justify-center gap-3 p-6">
        <Icon as={s.icon} className="size-8 text-brand" />
        <Text role="heading" aria-level="1" className="text-2xl font-semibold">
          {done ? x(["You are ready", "Hazırsınız"]) : x(s.title)}
        </Text>
        <Text className="text-base text-muted-foreground">
          {done ? x(["Open a note or start a chat.", "Bir not açın ya da sohbet başlatın."]) : x(s.body)}
        </Text>
      </View>
    </StandardScreen>
  )
}
export function ProfileScreen() {
  const x = useText()
  const [name, setName] = React.useState("Ada Aksoy")
  const [photo, setPhoto] = React.useState("")
  const [ask, setAsk] = React.useState(false)
  const { busy, done, submit, errors } = useSubmit()
  return (
    <StandardScreen title={x(["Profile", "Profil"])}>
      <View className="flex-row items-center gap-4">
        <Avatar alt={name} className="size-16">
          <AvatarFallback>
            <Text className="text-lg">
              {name
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)}
            </Text>
          </AvatarFallback>
        </Avatar>
        <View className="flex-1">
          <Text className="text-lg font-semibold">{name}</Text>
          <Text className="text-sm text-muted-foreground">{photo || "ada@example.com"}</Text>
        </View>
        <MediaPicker
          label={x(["Change photo", "Fotoğrafı değiştir"])}
          sources={{ photo: async () => [{ uri: "demo://photo", name: "portrait.jpg" }] }}
          onPick={([f]) => setPhoto(f?.name ?? "")}
        />
      </View>
      <FormField label={x(["Name", "Ad"])} error={errors.name && x(errors.name)}>
        <Input value={name} onChangeText={setName} autoComplete="name" />
      </FormField>
      <Button
        disabled={busy}
        aria-busy={busy}
        onPress={() =>
          void submit({ name: name.trim() ? undefined : ["Enter your name.", "Adınızı girin."] })
        }
      >
        <Text>{x(["Save", "Kaydet"])}</Text>
      </Button>
      <Text role="status" className="text-sm text-muted-foreground">
        {done ? x(["Saved.", "Kaydedildi."]) : ""}
      </Text>
      <Button variant="outline" onPress={() => setAsk(true)}>
        <Icon as={LogOutIcon} className="size-4" />
        <Text>{x(["Sign out", "Çıkış yap"])}</Text>
      </Button>
      <ActionSheet
        open={ask}
        onOpenChange={setAsk}
        title={x(["Sign out on this device?", "Bu cihazdan çıkılsın mı?"])}
        actions={[
          {
            id: "out",
            label: x(["Sign out", "Çıkış yap"]),
            icon: LogOutIcon,
            destructive: true,
            onPress: () => {},
          },
        ]}
      />
    </StandardScreen>
  )
}
export function SettingsScreen() {
  const x = useText()
  const { locale, setLocale } = useLocale()
  const theme = useTheme()
  const [notify, setNotify] = React.useState(true)
  return (
    <SettingsLayout
      title={x(["Settings", "Ayarlar"])}
      groups={[
        {
          id: "account",
          children: (
            <>
              <ListItem
                title="Ada Aksoy"
                description="ada@example.com"
                icon={UserIcon}
                disclosure
                onPress={() => {}}
              />
            </>
          ),
        },
        {
          id: "look",
          title: x(["Appearance", "Görünüm"]),
          footer: x(["System follows the setting of this device.", "Sistem, bu cihazın ayarını izler."]),
          children: (
            <View className="gap-3 p-4">
              <View className="flex-row items-center gap-3">
                <Icon as={MoonIcon} className="size-5 text-muted-foreground" />
                <Text className="flex-1">{x(["Theme", "Tema"])}</Text>
              </View>
              <SegmentedControl
                label={x(["Theme", "Tema"])}
                value={theme.mode}
                onValueChange={(mode) => theme.update({ mode: mode as typeof theme.mode })}
                options={[
                  { value: "light", label: x(["Light", "Açık"]) },
                  { value: "dark", label: x(["Dark", "Koyu"]) },
                  { value: "system", label: x(["System", "Sistem"]) },
                ]}
              />
            </View>
          ),
        },
        {
          id: "general",
          title: x(["General", "Genel"]),
          children: (
            <>
              <SettingsRow
                type="switch"
                title={x(["Notifications", "Bildirimler"])}
                icon={BellIcon}
                value={notify}
                onValueChange={setNotify}
              />
              <View className="flex-row items-center gap-3 border-t border-border px-4 py-2">
                <Icon as={GlobeIcon} className="size-5 text-muted-foreground" />
                <Text className="flex-1">{x(["Language", "Dil"])}</Text>
                <Picker
                  label={x(["Language", "Dil"])}
                  value={locale.startsWith("tr") ? "tr" : "en"}
                  onValueChange={setLocale}
                  options={[
                    { value: "en", label: "English" },
                    { value: "tr", label: "Türkçe" },
                  ]}
                />
              </View>
            </>
          ),
        },
        {
          id: "privacy",
          title: x(["Privacy", "Gizlilik"]),
          children: (
            <>
              <ListItem
                title={x(["Microphone access", "Mikrofon erişimi"])}
                icon={MicIcon}
                trailing={<Icon as={ChevronRightIcon} className="size-4 text-muted-foreground" />}
                onPress={() => {}}
              />
              <ListItem
                title={x(["Camera access", "Kamera erişimi"])}
                icon={CameraIcon}
                disclosure
                onPress={() => {}}
              />
            </>
          ),
        },
      ]}
    />
  )
}
