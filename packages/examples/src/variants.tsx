import * as React from "react"
import {
  BoldIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  CopyIcon,
  FileTextIcon,
  ImageIcon,
  InfoIcon,
  MailIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  ThumbsUpIcon,
} from "lucide-react"
import { toast } from "sonner"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Bubble,
  BubbleContent,
  BubbleReactions,
  Button,
  Calendar,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  IconButton,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Label,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Slider,
  Spinner,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@kaiwen-ui/web"

// Further examples of a component. The comment above each is its title: English | Türkçe.

/** Several open at once | Aynı anda birden çok açık */
export const Accordion_Multiple = () => (
  <Accordion type="multiple" defaultValue={["size", "care"]}>
    {[
      ["size", "Size", "38 × 24 cm, fits a 14-inch laptop."],
      ["care", "Care", "Wipe with a damp cloth."],
      ["returns", "Returns", "Send it back within 30 days."],
    ].map(([id, title, text]) => (
      <AccordionItem key={id} value={id!}>
        <AccordionTrigger>{title}</AccordionTrigger>
        <AccordionContent>{text}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
)
/** Without a border, one section disabled | Kenarlıksız, bir bölüm devre dışı */
export const Accordion_Plain = () => (
  <Accordion type="single" collapsible defaultValue="a" className="rounded-none border-0">
    <AccordionItem value="a">
      <AccordionTrigger>Where is my data stored?</AccordionTrigger>
      <AccordionContent>On this device. Sync is optional and encrypted.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="b">
      <AccordionTrigger>Can I move it to another computer?</AccordionTrigger>
      <AccordionContent>Yes, copy the folder or sign in there.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="c" disabled>
      <AccordionTrigger>Team plans (not available yet)</AccordionTrigger>
      <AccordionContent>Coming later.</AccordionContent>
    </AccordionItem>
  </Accordion>
)
/** Success and error | Başarı ve hata */
export const Alert_Variants = () => (
  <div className="grid gap-3">
    <Alert>
      <CheckCircle2Icon />
      <AlertTitle>The export is ready</AlertTitle>
      <AlertDescription>24 notes were saved to your downloads.</AlertDescription>
    </Alert>
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>The payment did not go through</AlertTitle>
      <AlertDescription>Check the card number and the expiry date, then try again.</AlertDescription>
    </Alert>
  </div>
)
/** With an action | Eylemli */
export const Alert_Action = () => (
  <Alert>
    <InfoIcon />
    <AlertTitle>A new version is available</AlertTitle>
    <AlertDescription>It installs when you restart.</AlertDescription>
    <AlertAction>
      <Button size="xs" variant="outline">
        Restart
      </Button>
    </AlertAction>
  </Alert>
)
/** As a pop-up in the corner | Köşede açılan bildirim olarak */
export const Alert_Popup = () => (
  <div className="flex justify-center">
    <Button
      variant="outline"
      onClick={() => toast.info("You are offline", { description: "Changes are saved on this device." })}
    >
      Show a notification
    </Button>
  </div>
)
/** Groups | Gruplar */
export const Attachment_Group = () => (
  <AttachmentGroup>
    {[
      ["report.pdf", "2.4 MB", <FileTextIcon key="i" />],
      ["header.png", "310 KB", <ImageIcon key="i" />],
    ].map(([name, size, icon]) => (
      <Attachment key={String(name)} size="sm">
        <AttachmentMedia>{icon}</AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>{name}</AttachmentTitle>
          <AttachmentDescription>{size}</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    ))}
  </AttachmentGroup>
)
/** Upload states | Yükleme durumları */
export const Attachment_States = () => (
  <div className="grid gap-2">
    <Attachment state="uploading">
      <AttachmentMedia>
        <Spinner />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>interview.wav</AttachmentTitle>
        <AttachmentDescription>Uploading, 62%</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
    <Attachment state="error">
      <AttachmentMedia>
        <CircleAlertIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>archive.zip</AttachmentTitle>
        <AttachmentDescription>Larger than 50 MB</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  </div>
)
/** Sizes | Boyutlar */
export const Avatar_Sizes = () => (
  <div className="flex items-center gap-3">
    {(["sm", "default", "lg"] as const).map((size) => (
      <Avatar key={size} size={size}>
        <AvatarFallback>AA</AvatarFallback>
      </Avatar>
    ))}
  </div>
)
/** With an icon | Simgeli */
export const Badge_Icon = () => (
  <div className="flex flex-wrap gap-2">
    <Badge variant="secondary">
      <CheckCircle2Icon />
      Done
    </Badge>
    <Badge variant="outline">
      <Spinner />
      Running
    </Badge>
    <Badge variant="outline" className="tabular-nums">
      128
    </Badge>
  </div>
)
/** Variants | Çeşitler */
export const Bubble_Variants = () => (
  <div className="flex flex-col gap-2">
    {(["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const).map((v) => (
      <Bubble key={v} variant={v}>
        <BubbleContent>{v}</BubbleContent>
      </Bubble>
    ))}
  </div>
)
/** Reactions | Tepkiler */
export const Bubble_Reactions = () => (
  <div className="pb-3">
    <Bubble variant="muted">
      <BubbleContent>The release is out.</BubbleContent>
      <BubbleReactions>
        <ThumbsUpIcon className="size-3" /> 3
      </BubbleReactions>
    </Bubble>
  </div>
)
/** Sizes | Boyutlar */
export const Button_Sizes = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Button size="xs">Extra small</Button>
    <Button size="sm">Small</Button>
    <Button>Default</Button>
    <Button size="lg">Large</Button>
    <Button size="icon" aria-label="Add">
      <PlusIcon />
    </Button>
  </div>
)
/** Icons, loading and disabled | Simge, yükleme ve devre dışı */
export const Button_States = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Button>
      <MailIcon />
      Send invitation
    </Button>
    <Button disabled>
      <Spinner />
      Sending
    </Button>
    <Button variant="outline" disabled>
      Not available
    </Button>
    <Button variant="outline" asChild>
      <a href="#docs">A link that looks like a button</a>
    </Button>
  </div>
)
/** Date range | Tarih aralığı */
export function Calendar_Range() {
  const [range, setRange] = React.useState<{ from: Date | undefined; to?: Date } | undefined>({
    from: new Date(2026, 2, 9),
    to: new Date(2026, 2, 13),
  })
  return (
    <Calendar
      mode="range"
      selected={range}
      onSelect={setRange}
      defaultMonth={new Date(2026, 2)}
      className="rounded-md border"
    />
  )
}
/** With an action and a form | Eylemli ve formlu */
export const Card_Form = () => (
  <Card>
    <CardHeader>
      <CardTitle>Invite people</CardTitle>
      <CardDescription>They get an email with a link.</CardDescription>
      <CardAction>
        <Button variant="link" size="sm">
          Copy link
        </Button>
      </CardAction>
    </CardHeader>
    <CardContent>
      <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
        <Input type="email" aria-label="Email" placeholder="name@example.com" />
        <Button type="submit">Invite</Button>
      </form>
    </CardContent>
  </Card>
)
/** With a description | Açıklamalı */
export const Checkbox_Description = () => (
  <Field orientation="horizontal" className="max-w-sm">
    <Checkbox id="share-usage" defaultChecked />
    <FieldContent>
      <FieldLabel htmlFor="share-usage">Share anonymous usage</FieldLabel>
      <FieldDescription>Counts how often a feature is used. Never the content.</FieldDescription>
    </FieldContent>
  </Field>
)
/** Mixed, disabled and invalid | Karışık, devre dışı ve geçersiz */
export const Checkbox_States = () => (
  <div className="grid gap-3">
    <div className="flex items-center gap-2">
      <Checkbox id="c-mixed" checked="indeterminate" />
      <Label htmlFor="c-mixed">Some files selected</Label>
    </div>
    <div className="flex items-center gap-2">
      <Checkbox id="c-off" disabled />
      <Label htmlFor="c-off">Not available</Label>
    </div>
    <div className="flex items-center gap-2">
      <Checkbox id="c-invalid" aria-invalid />
      <Label htmlFor="c-invalid">Accept the terms to continue</Label>
    </div>
  </div>
)
/** Long content | Uzun içerik */
export const Dialog_Scroll = () => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="outline">Release notes</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Release notes</DialogTitle>
        <DialogDescription>The title stays in place while the text scrolls.</DialogDescription>
      </DialogHeader>
      <div
        className="focus-visible:ring-ring max-h-60 overflow-y-auto text-sm outline-none focus-visible:ring-2"
        tabIndex={0}
        role="region"
        aria-label="Release notes"
      >
        <ul className="list-disc space-y-2 ps-5">
          {Array.from({ length: 24 }, (_, i) => (
            <li key={i}>Change {i + 1}</li>
          ))}
        </ul>
      </div>
    </DialogContent>
  </Dialog>
)
/** Checkboxes and radio items | Onay ve seçenek öğeleri */
export function DropdownMenu_Choices() {
  const [bar, setBar] = React.useState(true)
  const [sort, setSort] = React.useState("name")
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">View</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48">
        <DropdownMenuCheckboxItem checked={bar} onCheckedChange={setBar}>
          Status bar
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
/** With a border | Kenarlıklı */
export const Empty_Bordered = () => (
  <Empty className="border border-dashed">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <SearchIcon />
      </EmptyMedia>
      <EmptyTitle>Nothing matches “atlsa”</EmptyTitle>
      <EmptyDescription>Check the spelling, or search in all workspaces.</EmptyDescription>
    </EmptyHeader>
  </Empty>
)
/** A set of choices | Seçenek kümesi */
export const Field_Set = () => (
  <FieldSet>
    <FieldLegend>Notify me about</FieldLegend>
    <FieldDescription>You can change this later.</FieldDescription>
    {["Comments", "New versions", "Billing"].map((v) => (
      <Field key={v} orientation="horizontal">
        <Checkbox id={`notify-${v}`} defaultChecked={v === "Comments"} />
        <FieldLabel htmlFor={`notify-${v}`} className="font-normal">
          {v}
        </FieldLabel>
      </Field>
    ))}
  </FieldSet>
)
/** Disabled, invalid and file | Devre dışı, geçersiz ve dosya */
export const Input_States = () => (
  <div className="grid gap-3">
    <Input aria-label="Disabled" disabled defaultValue="Set by your team" />
    <Field data-invalid>
      <FieldLabel htmlFor="i-email">Email</FieldLabel>
      <Input id="i-email" aria-invalid aria-describedby="i-email-error" defaultValue="ada@" />
      <FieldError id="i-email-error">Enter a full address, such as ada@example.com.</FieldError>
    </Field>
    <Input type="file" aria-label="Picture" />
  </div>
)
/** Text and units | Metin ve birimler */
export const InputGroup_Text = () => (
  <div className="grid gap-3">
    <InputGroup>
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label="Address" placeholder="example.com" />
    </InputGroup>
    <InputGroup>
      <InputGroupAddon>$</InputGroupAddon>
      <InputGroupInput aria-label="Price" defaultValue="48.00" inputMode="decimal" />
      <InputGroupAddon align="inline-end">USD</InputGroupAddon>
    </InputGroup>
  </div>
)
/** List | Liste */
export const Item_List = () => (
  <ItemGroup className="gap-0! rounded-lg border">
    {[
      ["AA", "Ada Aksoy", "Owner"],
      ["DK", "Deniz Kaya", "Editor"],
      ["ME", "Mert Eren", "Reader"],
    ].map(([short, name, role], i) => (
      <React.Fragment key={name}>
        {i > 0 && <ItemSeparator className="my-0" />}
        <Item size="sm" role="listitem">
          <ItemMedia>
            <Avatar>
              <AvatarFallback>{short}</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
            <ItemDescription>{role}</ItemDescription>
          </ItemContent>
        </Item>
      </React.Fragment>
    ))}
  </ItemGroup>
)
/** Actions under a message | İletinin altında eylemler */
export const Message_Actions = () => (
  <Message>
    <MessageAvatar>
      <Avatar>
        <AvatarFallback>K</AvatarFallback>
      </Avatar>
    </MessageAvatar>
    <MessageContent>
      <Bubble variant="ghost">
        <BubbleContent>The tests pass again. The change is on the branch and ready to review.</BubbleContent>
      </Bubble>
      <MessageFooter>
        <IconButton label="Copy">
          <CopyIcon />
        </IconButton>
        <IconButton label="Answer again">
          <RefreshCwIcon />
        </IconButton>
      </MessageFooter>
    </MessageContent>
  </Message>
)
/** With an attachment | Ekli */
export const Message_Attachment = () => (
  <Message align="end">
    <MessageContent>
      <Attachment size="sm">
        <AttachmentMedia>
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>report.pdf</AttachmentTitle>
          <AttachmentDescription>2.4 MB</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Bubble align="end">
        <BubbleContent>Summarize this in three points.</BubbleContent>
      </Bubble>
    </MessageContent>
  </Message>
)
/** Values | Değerler */
export const Progress_Values = () => (
  <div className="grid gap-4">
    {[0, 45, 100].map((v) => (
      <Progress key={v} value={v} aria-label={`${v}%`} />
    ))}
  </div>
)
/** With descriptions | Açıklamalı */
export const RadioGroup_Descriptions = () => (
  <RadioGroup defaultValue="workspace" aria-label="Who can open the note">
    {[
      ["private", "Only me", "Nobody else sees the note."],
      ["workspace", "Workspace", "Everyone in Atlas can read it."],
      ["public", "Anyone with the link", "Also people without an account."],
    ].map(([id, label, text]) => (
      <Field key={id} orientation="horizontal">
        <RadioGroupItem value={id!} id={`who-${id}`} />
        <FieldContent>
          <FieldLabel htmlFor={`who-${id}`}>{label}</FieldLabel>
          <FieldDescription>{text}</FieldDescription>
        </FieldContent>
      </Field>
    ))}
  </RadioGroup>
)
/** Groups | Gruplar */
export const Select_Groups = () => (
  <Select>
    <SelectTrigger aria-label="Time zone" className="w-56">
      <SelectValue placeholder="Choose a time zone" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Europe</SelectLabel>
        <SelectItem value="ist">Istanbul</SelectItem>
        <SelectItem value="ber">Berlin</SelectItem>
        <SelectItem value="lon">London</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectGroup>
        <SelectLabel>Asia</SelectLabel>
        <SelectItem value="tok">Tokyo</SelectItem>
        <SelectItem value="sel">Seoul</SelectItem>
      </SelectGroup>
    </SelectContent>
  </Select>
)
/** Long list below the field | Alanın altında uzun liste */
export const Select_Long = () => (
  <Select defaultValue="8">
    <SelectTrigger aria-label="Hour" className="w-40">
      <SelectValue />
    </SelectTrigger>
    <SelectContent position="popper" className="max-h-60">
      {Array.from({ length: 24 }, (_, i) => (
        <SelectItem key={i} value={String(i)}>
          {String(i).padStart(2, "0")}:00
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)
/** Disabled and invalid | Devre dışı ve geçersiz */
export const Select_States = () => (
  <div className="flex flex-wrap gap-3">
    <Select disabled>
      <SelectTrigger aria-label="Region" className="w-44">
        <SelectValue placeholder="Set by your team" />
      </SelectTrigger>
    </Select>
    <Select>
      <SelectTrigger aria-label="Country" aria-invalid className="w-44">
        <SelectValue placeholder="Choose a country" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="tr">Türkiye</SelectItem>
        <SelectItem value="de">Germany</SelectItem>
      </SelectContent>
    </Select>
  </div>
)
/** Sides | Kenarlar */
export const Sheet_Sides = () => (
  <div className="flex flex-wrap justify-center gap-2">
    {(["left", "right", "top", "bottom"] as const).map((side) => (
      <Sheet key={side}>
        <SheetTrigger asChild>
          <Button variant="outline">From the {side}</Button>
        </SheetTrigger>
        <SheetContent side={side}>
          <SheetHeader>
            <SheetTitle>Details</SheetTitle>
            <SheetDescription>This sheet is attached to the {side} edge.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    ))}
  </div>
)
/** Range and steps | Aralık ve adımlar */
export function Slider_Range() {
  const [range, setRange] = React.useState([20, 60])
  return (
    <div className="grid gap-3 text-sm">
      <span className="text-muted-foreground tabular-nums">
        {range[0]} – {range[1]}
      </span>
      <Slider aria-label="Price" value={range} onValueChange={setRange} step={10} />
    </div>
  )
}
/** In a settings row | Ayar satırında */
export const Switch_Row = () => (
  <Field orientation="horizontal" className="w-80 rounded-lg border p-3">
    <FieldContent>
      <FieldLabel htmlFor="sync">Sync over mobile data</FieldLabel>
      <FieldDescription>Large files wait for Wi-Fi.</FieldDescription>
    </FieldContent>
    <Switch id="sync" />
  </Field>
)
/** Sizes and disabled | Boyutlar ve devre dışı */
export const Switch_States = () => (
  <div className="flex items-center gap-4">
    <Switch size="sm" aria-label="Small" defaultChecked />
    <Switch aria-label="Default" defaultChecked />
    <Switch aria-label="Disabled" disabled />
  </div>
)
/** Line style | Çizgi biçimi */
export const Tabs_Line = () => (
  <Tabs defaultValue="overview">
    <TabsList variant="line">
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="activity">Activity</TabsTrigger>
      <TabsTrigger value="settings">Settings</TabsTrigger>
    </TabsList>
    {["overview", "activity", "settings"].map((v) => (
      <TabsContent key={v} value={v} className="text-muted-foreground pt-3 text-sm">
        {v === "overview" ? "Three runs today, all passed." : `The ${v} of this project.`}
      </TabsContent>
    ))}
  </Tabs>
)
/** With a hint and a button | İpuçlu ve düğmeli */
export const Textarea_Field = () => (
  <Field>
    <FieldLabel htmlFor="feedback">Feedback</FieldLabel>
    <Textarea id="feedback" rows={4} placeholder="What should be better?" />
    <FieldDescription>We read every message.</FieldDescription>
    <Button className="self-start">Send</Button>
  </Field>
)
/** Sizes | Boyutlar */
export const Toggle_Sizes = () => (
  <div className="flex items-center gap-2">
    {(["sm", "default", "lg"] as const).map((size) => (
      <Toggle key={size} size={size} variant="outline" aria-label={`Bold, ${size}`}>
        <BoldIcon />
      </Toggle>
    ))}
  </div>
)
/** One choice with text | Metinli tek seçim */
export function ToggleGroup_Text() {
  const [value, setValue] = React.useState("week")
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={value}
      onValueChange={(v) => v && setValue(v)}
      aria-label="Range"
    >
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
      <ToggleGroupItem value="month">Month</ToggleGroupItem>
    </ToggleGroup>
  )
}
/** Sides | Yönler */
export const Tooltip_Sides = () => (
  <div className="flex flex-wrap justify-center gap-2">
    {(["top", "right", "bottom", "left"] as const).map((side) => (
      <Tooltip key={side}>
        <TooltipTrigger asChild>
          <Button variant="outline">{side}</Button>
        </TooltipTrigger>
        <TooltipContent side={side}>Opens on the {side}</TooltipContent>
      </Tooltip>
    ))}
  </div>
)
