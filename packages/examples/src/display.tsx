import * as React from "react"
import { FileTextIcon, FolderIcon, InfoIcon, InboxIcon, XIcon } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Alert,
  AlertDescription,
  AlertTitle,
  AspectRatio,
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Bubble,
  BubbleContent,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  DataTable,
  DirectionProvider,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Kbd,
  KbdGroup,
  Marker,
  MarkerContent,
  Message,
  MessageAvatar,
  MessageContent,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  Progress,
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Separator,
  Skeleton,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
  TableFooter,
  Slider,
  ToggleGroup,
  ToggleGroupItem,
  MessageGroup,
  MessageHeader,
  MessageFooter,
  KaiwenLogo,
} from "@kaiwen-ui/web"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
} from "@kaiwen-ui/web/chart"
import { Response } from "@kaiwen-ui/web/response"

const snippet = `export const theme = {
  density: "compact",
  radius: 6,
}`
const week = [
  { day: "Mon", runs: 162, errors: 13 },
  { day: "Tue", runs: 201, errors: 21 },
  { day: "Wed", runs: 184, errors: 34 },
  { day: "Thu", runs: 246, errors: 12 },
  { day: "Fri", runs: 228, errors: 18 },
  { day: "Sat", runs: 121, errors: 7 },
  { day: "Sun", runs: 142, errors: 9 },
]
const invoices = [
  { month: "March 2026", paid: false, method: "Card", amount: "$48.00" },
  { month: "February 2026", paid: true, method: "Card", amount: "$48.00" },
  { month: "January 2026", paid: true, method: "Transfer", amount: "$60.00" },
]
interface Project {
  name: string
  owner: string
  status: "Active" | "Paused" | "Done"
  tasks: number
}
const projects: Project[] = [
  { name: "Atlas", owner: "Ada", status: "Active", tasks: 24 },
  { name: "Beacon", owner: "Deniz", status: "Paused", tasks: 8 },
  { name: "Cinder", owner: "Mert", status: "Active", tasks: 15 },
  { name: "Delta", owner: "Ada", status: "Done", tasks: 31 },
  { name: "Ember", owner: "Lina", status: "Active", tasks: 5 },
  { name: "Fjord", owner: "Deniz", status: "Done", tasks: 12 },
  { name: "Grove", owner: "Mert", status: "Paused", tasks: 3 },
]
const projectColumns: ColumnDef<Project>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: (c) => <span className="font-medium">{c.row.original.name}</span>,
  },
  { accessorKey: "owner", header: "Owner" },
  {
    accessorKey: "status",
    header: "Status",
    cell: (c) => (
      <Badge variant={c.row.original.status === "Active" ? "secondary" : "outline"}>
        {c.row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "tasks",
    header: "Tasks",
    cell: (c) => <span className="tabular-nums">{c.row.original.tasks}</span>,
  },
]

export const AlertExample = () => (
  <Alert>
    <InfoIcon />
    <AlertTitle>You are offline</AlertTitle>
    <AlertDescription>Changes are saved on this device and sent when you reconnect.</AlertDescription>
  </Alert>
)
export const AspectRatioExample = () => (
  <AspectRatio
    ratio={16 / 9}
    className="bg-muted text-muted-foreground flex items-center justify-center rounded-md text-sm"
  >
    16 : 9
  </AspectRatio>
)
export const AvatarExample = () => (
  <div className="flex items-center gap-4">
    <Avatar>
      <AvatarFallback>AA</AvatarFallback>
      <AvatarBadge className="bg-success" />
    </Avatar>
    <Avatar>
      <AvatarFallback>DK</AvatarFallback>
    </Avatar>
    <AvatarGroup>
      {["AA", "DK", "ME"].map((n) => (
        <Avatar key={n}>
          <AvatarFallback>{n}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+4</AvatarGroupCount>
    </AvatarGroup>
  </div>
)
export const KaiwenLogoExample = () => (
  <div className="flex items-end gap-6">
    <KaiwenLogo className="h-12" />
    <KaiwenLogo aria-hidden className="text-muted-foreground h-8" />
    <span className="flex items-center gap-2 text-sm font-semibold">
      <KaiwenLogo aria-hidden className="h-5" />
      Kaiwen UI
    </span>
  </div>
)
export const BadgeExample = () => (
  <div className="flex gap-2">
    <Badge>New</Badge>
    <Badge variant="secondary">Draft</Badge>
    <Badge variant="outline">v2.1</Badge>
    <Badge variant="destructive">Failed</Badge>
  </div>
)
export const CardExample = () => (
  <Card>
    <CardHeader>
      <CardTitle>Storage</CardTitle>
      <CardDescription>18 of 50 GB used</CardDescription>
    </CardHeader>
    <CardContent>
      <Progress value={36} aria-label="Storage used" />
    </CardContent>
    <CardFooter>
      <Button variant="outline" size="sm">
        Manage
      </Button>
    </CardFooter>
  </Card>
)
export const CarouselExample = () => (
  <Carousel className="mx-auto max-w-64" aria-label="Highlights">
    <CarouselContent>
      {["Notes", "Agents", "Audio"].map((s) => (
        <CarouselItem key={s}>
          <div className="bg-muted flex h-36 items-center justify-center rounded-md text-sm">{s}</div>
        </CarouselItem>
      ))}
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
)
export const ChartExample = () => (
  <ChartContainer
    config={{
      runs: { label: "Runs", color: "var(--chart-1)" },
      errors: { label: "Errors", color: "var(--chart-3)" },
    }}
    className="aspect-auto h-56 w-full"
  >
    <BarChart accessibilityLayer data={week}>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
      <ChartTooltip content={<ChartTooltipContent />} />
      <ChartLegend content={<ChartLegendContent />} />
      <Bar dataKey="runs" fill="var(--color-runs)" radius={3} />
      <Bar dataKey="errors" fill="var(--color-errors)" radius={3} />
    </BarChart>
  </ChartContainer>
)
export function DataTableExample() {
  return (
    <DataTable
      label="Projects"
      columns={projectColumns}
      data={projects}
      getRowId={(r) => r.name}
      pageSize={5}
      selectable
    />
  )
}
export const TableExample = () => (
  <Table aria-label="Invoices">
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Method</TableHead>
        <TableHead className="text-end">Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {invoices.map((i) => (
        <TableRow key={i.month}>
          <TableCell className="font-medium">{i.month}</TableCell>
          <TableCell>
            <Badge variant={i.paid ? "secondary" : "outline"}>{i.paid ? "Paid" : "Open"}</Badge>
          </TableCell>
          <TableCell>{i.method}</TableCell>
          <TableCell className="text-end tabular-nums">{i.amount}</TableCell>
        </TableRow>
      ))}
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell colSpan={3}>Total</TableCell>
        <TableCell className="text-end tabular-nums">$156.00</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
)
export function DirectionExample() {
  const [dir, setDir] = React.useState<"ltr" | "rtl">("rtl")
  const rtl = dir === "rtl"
  return (
    <div className="grid gap-4">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={dir}
        onValueChange={(v) => v && setDir(v as "ltr" | "rtl")}
        aria-label="Reading direction"
      >
        <ToggleGroupItem value="ltr">Left to right</ToggleGroupItem>
        <ToggleGroupItem value="rtl">Right to left</ToggleGroupItem>
      </ToggleGroup>
      <DirectionProvider dir={dir}>
        <div dir={dir} lang={rtl ? "ar" : "en"} className="grid gap-4 rounded-lg border p-4">
          <Item className="p-0">
            <ItemMedia variant="icon">
              <FolderIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{rtl ? "الأبحاث" : "Research"}</ItemTitle>
              <ItemDescription>{rtl ? "١٤ ملفًا" : "14 files"}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Switch aria-label={rtl ? "إشعارات" : "Notifications"} defaultChecked />
            </ItemActions>
          </Item>
          <Slider aria-label={rtl ? "حجم الخط" : "Font size"} defaultValue={[30]} />
        </div>
      </DirectionProvider>
    </div>
  )
}
export const EmptyExample = () => (
  <Empty>
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <InboxIcon />
      </EmptyMedia>
      <EmptyTitle>No notes yet</EmptyTitle>
      <EmptyDescription>Notes you create appear here.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button size="sm">New note</Button>
    </EmptyContent>
  </Empty>
)
export const ItemExample = () => (
  <Item variant="outline">
    <ItemMedia variant="icon">
      <FolderIcon />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>Research</ItemTitle>
      <ItemDescription>14 files, changed today</ItemDescription>
    </ItemContent>
    <ItemActions>
      <Button variant="outline" size="sm">
        Open
      </Button>
    </ItemActions>
  </Item>
)
export const KbdExample = () => (
  <div className="flex items-center gap-4 text-sm">
    <span className="flex items-center gap-2">
      Search
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </span>
    <span className="flex items-center gap-2">
      Close
      <Kbd>Esc</Kbd>
    </span>
  </div>
)
export function ProgressExample() {
  const [value, setValue] = React.useState(35)
  React.useEffect(() => {
    const timer = setTimeout(() => setValue(62), 600)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="grid gap-2 text-sm">
      <div className="flex justify-between">
        Uploading report.pdf
        <span className="text-muted-foreground tabular-nums">{value}%</span>
      </div>
      <Progress value={value} aria-label="Upload" />
    </div>
  )
}
export const SpinnerExample = () => (
  <div className="flex items-center gap-4 text-sm">
    <Spinner />
    <Button disabled>
      <Spinner />
      Saving
    </Button>
  </div>
)
export const SkeletonExample = () => (
  <div aria-hidden className="flex items-start gap-3">
    <Skeleton className="size-9 rounded-full" />
    <div className="grid flex-1 gap-2">
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-4" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  </div>
)
export const SeparatorExample = () => (
  <div className="flex h-5 items-center gap-3 text-sm">
    Edit
    <Separator orientation="vertical" />
    Preview
    <Separator orientation="vertical" />
    History
  </div>
)
export const ScrollAreaExample = () => (
  <ScrollArea className="h-48 rounded-md border">
    <ul className="divide-y px-3 text-sm">
      {Array.from({ length: 24 }, (_, i) => (
        <li key={i} className="py-2">
          Note {i + 1}
        </li>
      ))}
    </ul>
  </ScrollArea>
)
export const ResizableExample = () => (
  <div className="h-56 overflow-hidden rounded-md border">
    <ResizablePanelGroup orientation="horizontal">
      <ResizablePanel defaultSize="30%" minSize="20%" className="bg-sidebar p-3 text-sm">
        Files
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize files" />
      <ResizablePanel className="p-3 text-sm">Editor</ResizablePanel>
    </ResizablePanelGroup>
  </div>
)
export const TypographyExample = () => (
  <div className="grid gap-3">
    <Text variant="title" as="h2">
      Release notes
    </Text>
    <Text variant="heading" as="h3">
      Fixed
    </Text>
    <Text variant="body">
      Opening a large file no longer blocks typing. Set <Text variant="code">virtual</Text> on the tree to get
      the same in your own lists.
    </Text>
    <Text variant="caption">12 March 2026</Text>
  </div>
)
export const CodeBlockExample = () => (
  <CodeBlock>
    <CodeBlockHeader>
      <CodeBlockTitle>theme.ts</CodeBlockTitle>
      <CodeBlockActions>
        <CodeBlockCopyButton value={snippet} />
      </CodeBlockActions>
    </CodeBlockHeader>
    <CodeBlockContent>{snippet}</CodeBlockContent>
  </CodeBlock>
)
export const AttachmentExample = () => (
  <Attachment>
    <AttachmentMedia>
      <FileTextIcon />
    </AttachmentMedia>
    <AttachmentContent>
      <AttachmentTitle>report.pdf</AttachmentTitle>
      <AttachmentDescription>PDF, 2.4 MB</AttachmentDescription>
    </AttachmentContent>
    <AttachmentActions>
      <AttachmentAction aria-label="Remove report.pdf">
        <XIcon />
      </AttachmentAction>
    </AttachmentActions>
  </Attachment>
)
export const BubbleExample = () => (
  <div className="flex flex-col gap-2">
    <Bubble variant="muted">
      <BubbleContent>The build finished in 42 seconds. All 128 tests passed.</BubbleContent>
    </Bubble>
    <Bubble align="end">
      <BubbleContent>Deploy it.</BubbleContent>
    </Bubble>
    <Bubble variant="muted">
      <BubbleContent>Done. The new version is live.</BubbleContent>
    </Bubble>
  </div>
)
export const MarkerExample = () => (
  <div className="grid gap-3">
    <Bubble variant="muted">
      <BubbleContent>See you tomorrow.</BubbleContent>
    </Bubble>
    <Marker variant="separator">
      <MarkerContent>Today</MarkerContent>
    </Marker>
    <Bubble variant="muted">
      <BubbleContent>Good morning.</BubbleContent>
    </Bubble>
  </div>
)
export const MessageExample = () => (
  <MessageGroup className="gap-4">
    <Message align="end">
      <MessageContent>
        <Bubble align="end">
          <BubbleContent>Why did the build fail?</BubbleContent>
        </Bubble>
        <MessageFooter>13:42</MessageFooter>
      </MessageContent>
    </Message>
    <Message>
      <MessageAvatar>
        <Avatar>
          <AvatarFallback>K</AvatarFallback>
        </Avatar>
      </MessageAvatar>
      <MessageContent>
        <MessageHeader>Kai</MessageHeader>
        <Bubble variant="muted">
          <BubbleContent>
            Two snapshot tests failed because the header changed its height. I can update both.
          </BubbleContent>
        </Bubble>
        <MessageFooter>13:43</MessageFooter>
      </MessageContent>
    </Message>
  </MessageGroup>
)
export const MessageScrollerExample = () => (
  <div className="h-64 rounded-md border">
    <MessageScrollerProvider>
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent className="gap-2 p-3">
            {Array.from({ length: 12 }, (_, i) => (
              <MessageScrollerItem key={i} messageId={`m${i}`}>
                <Bubble variant={i % 3 ? "muted" : "default"} align={i % 3 ? "start" : "end"}>
                  <BubbleContent>{i % 3 ? `Step ${i} is done.` : "What is next?"}</BubbleContent>
                </Bubble>
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  </div>
)
export function QuestionnaireExample() {
  const [answer, setAnswer] = React.useState("")
  const items = [
    { name: "scope", required: true, choices: [{ value: "all" }, { value: "changed" }] },
    { name: "tests", choices: [{ value: "yes" }, { value: "no" }] },
  ] as const
  return (
    <Questionnaire defaultItem="scope" items={items} onSubmit={() => setAnswer("Answers sent.")}>
      <QuestionnaireProgress />
      <QuestionnaireItem name="scope" required>
        <QuestionnaireTitle>Which files should I review?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="all">All files</QuestionnaireChoice>
          <QuestionnaireChoice value="changed">Changed files</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="tests">
        <QuestionnaireTitle>Should I run the tests?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="yes">Yes</QuestionnaireChoice>
          <QuestionnaireChoice value="no">No</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious>Back</QuestionnairePrevious>
        <QuestionnaireNext>Next</QuestionnaireNext>
        <QuestionnaireSubmit>Send</QuestionnaireSubmit>
      </QuestionnaireActions>
      <p role="status" className="text-sm">
        {answer}
      </p>
    </Questionnaire>
  )
}
export const TraceExample = () => (
  <Trace>
    <TraceLine>
      <TraceIcon>
        <FileTextIcon />
      </TraceIcon>
      <TraceTitle>Read 4 files</TraceTitle>
    </TraceLine>
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine>
          <TraceTitle>Thought for 6 seconds</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>The failing test expects a sorted list.</TraceCollapsibleContent>
    </TraceCollapsible>
  </Trace>
)
export const ResponseExample = () => (
  <Response>
    {"The cache key includes the **commit hash**.\n\n1. Remove it from the key\n2. Run `pnpm build` twice"}
  </Response>
)
