import * as React from "react"
import {
  BoldIcon,
  CopyIcon,
  ItalicIcon,
  PlusIcon,
  SearchIcon,
  UnderlineIcon,
  BookmarkIcon,
} from "lucide-react"
import {
  Button,
  ButtonGroup,
  ButtonGroupText,
  Calendar,
  Checkbox,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  CopyButton,
  DatePicker,
  DropdownMenuItem,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  IconButton,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Label,
  NativeSelect,
  NativeSelectOption,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  SplitButton,
  Switch,
  Textarea,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
} from "@kaiwen-ui/web"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@kaiwen-ui/web/form"
import { useForm } from "react-hook-form"

export const ButtonExample = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Button>Save changes</Button>
    <Button variant="outline">Cancel</Button>
    <Button variant="secondary">
      <PlusIcon />
      New note
    </Button>
    <Button variant="ghost">Skip</Button>
    <Button variant="destructive">Delete</Button>
    <Button variant="link">Read more</Button>
  </div>
)
export const IconButtonExample = () => (
  <div className="flex items-center gap-1">
    <IconButton label="New note" shortcut="mod+n">
      <PlusIcon />
    </IconButton>
    <IconButton label="Search" shortcut="mod+f">
      <SearchIcon />
    </IconButton>
    <IconButton label="Copy" variant="outline">
      <CopyIcon />
    </IconButton>
  </div>
)
export const ButtonGroupExample = () => (
  <ButtonGroup aria-label="Page">
    <Button variant="outline" size="sm">
      Previous
    </Button>
    <ButtonGroupText>3 of 12</ButtonGroupText>
    <Button variant="outline" size="sm">
      Next
    </Button>
  </ButtonGroup>
)
export const SplitButtonExample = () => (
  <SplitButton
    menuLabel="More ways to export"
    menu={
      <>
        <DropdownMenuItem>Export as CSV</DropdownMenuItem>
        <DropdownMenuItem>Export as JSON</DropdownMenuItem>
      </>
    }
  >
    Export as PDF
  </SplitButton>
)
export const CopyButtonExample = () => (
  <div className="flex items-center gap-2 rounded-md border px-2 py-1 font-mono text-xs">
    pnpm add @kaiwen-ui/web
    <CopyButton value="pnpm add @kaiwen-ui/web" />
  </div>
)
export const ToggleExample = () => (
  <div className="flex items-center gap-2">
    <Toggle aria-label="Bold" defaultPressed>
      <BoldIcon />
    </Toggle>
    <Toggle aria-label="Italic">
      <ItalicIcon />
    </Toggle>
    <Toggle variant="outline">
      <BookmarkIcon />
      Bookmark
    </Toggle>
  </div>
)
export const ToggleGroupExample = () => (
  <ToggleGroup type="multiple" defaultValue={["bold"]} aria-label="Text style">
    <ToggleGroupItem value="bold" aria-label="Bold">
      <BoldIcon />
    </ToggleGroupItem>
    <ToggleGroupItem value="italic" aria-label="Italic">
      <ItalicIcon />
    </ToggleGroupItem>
    <ToggleGroupItem value="underline" aria-label="Underline">
      <UnderlineIcon />
    </ToggleGroupItem>
  </ToggleGroup>
)
export const InputExample = () => <Input type="email" aria-label="Email" placeholder="name@example.com" />
export const InputGroupExample = () => (
  <InputGroup>
    <InputGroupAddon>
      <SearchIcon />
    </InputGroupAddon>
    <InputGroupInput aria-label="Search notes" placeholder="Search notes" />
    <InputGroupAddon align="inline-end">12 results</InputGroupAddon>
  </InputGroup>
)
export const InputOtpExample = () => (
  <InputOTP maxLength={6} aria-label="Verification code">
    <InputOTPGroup>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <InputOTPSlot key={i} index={i} />
      ))}
    </InputOTPGroup>
  </InputOTP>
)
export const TextareaExample = () => <Textarea aria-label="Description" placeholder="Describe the change" />
export const LabelExample = () => (
  <div className="grid gap-1.5">
    <Label htmlFor="workspace-name">Workspace name</Label>
    <Input id="workspace-name" defaultValue="Atlas" />
  </div>
)
export const FieldExample = () => (
  <FieldGroup className="mx-auto max-w-sm">
    <Field>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" type="email" placeholder="name@example.com" />
      <FieldDescription>Used for sign-in and receipts.</FieldDescription>
    </Field>
    <Field data-invalid>
      <FieldLabel htmlFor="url">Endpoint</FieldLabel>
      <Input id="url" aria-invalid aria-describedby="url-error" defaultValue="localhost" />
      <FieldError id="url-error">Start the address with https://</FieldError>
    </Field>
  </FieldGroup>
)
export function FormExample() {
  const form = useForm({ defaultValues: { name: "" } })
  const [saved, setSaved] = React.useState("")
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((v) => setSaved(v.name))} className="mx-auto grid max-w-sm gap-4">
        <FormField
          control={form.control}
          name="name"
          rules={{ required: "Enter a name." }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Shown to people you share with.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="justify-self-start">
          Save
        </Button>
        <p role="status" className="text-muted-foreground text-xs">
          {saved && `Saved as ${saved}.`}
        </p>
      </form>
    </Form>
  )
}
export const CheckboxExample = () => (
  <div className="grid gap-3">
    {[
      ["updates", "Install updates automatically", true],
      ["beta", "Include beta versions", false],
    ].map(([id, label, on]) => (
      <div key={String(id)} className="flex items-center gap-2">
        <Checkbox id={String(id)} defaultChecked={!!on} />
        <Label htmlFor={String(id)}>{label}</Label>
      </div>
    ))}
  </div>
)
export const SwitchExample = () => (
  <div className="flex items-center gap-2">
    <Switch id="spellcheck" defaultChecked />
    <Label htmlFor="spellcheck">Check spelling</Label>
  </div>
)
export const RadioGroupExample = () => (
  <RadioGroup defaultValue="system" aria-label="Theme" className="w-fit">
    {["Light", "Dark", "System"].map((v) => (
      <div key={v} className="flex items-center gap-2">
        <RadioGroupItem id={`theme-${v}`} value={v.toLowerCase()} />
        <Label htmlFor={`theme-${v}`}>{v}</Label>
      </div>
    ))}
  </RadioGroup>
)
export const SelectExample = () => (
  <Select defaultValue="en">
    <SelectTrigger aria-label="Language" className="w-52">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="en">English</SelectItem>
      <SelectItem value="tr">Türkçe</SelectItem>
      <SelectItem value="de">Deutsch</SelectItem>
      <SelectItem value="ja">日本語</SelectItem>
    </SelectContent>
  </Select>
)
export const NativeSelectExample = () => (
  <NativeSelect aria-label="Region" defaultValue="eu">
    <NativeSelectOption value="eu">Europe</NativeSelectOption>
    <NativeSelectOption value="us">United States</NativeSelectOption>
  </NativeSelect>
)
export const ComboboxExample = () => (
  <Combobox items={["Ankara", "Berlin", "Istanbul", "London", "Tokyo"]}>
    <ComboboxInput aria-label="City" placeholder="Choose a city" className="w-56" />
    <ComboboxContent>
      <ComboboxEmpty>No city found.</ComboboxEmpty>
      <ComboboxList>
        {(city: string) => (
          <ComboboxItem key={city} value={city}>
            {city}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
)
export function CalendarExample() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 2, 12))
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      defaultMonth={new Date(2026, 2)}
      className="rounded-md border"
    />
  )
}
export const DatePickerExample = () => <DatePicker aria-label="Due date" />
export function SliderExample() {
  const [size, setSize] = React.useState([14])
  return (
    <div className="grid gap-3 text-sm">
      <div className="flex justify-between">
        Font size
        <span className="text-muted-foreground tabular-nums">{size[0]} px</span>
      </div>
      <Slider aria-label="Font size" value={size} onValueChange={setSize} min={10} max={24} />
    </div>
  )
}
