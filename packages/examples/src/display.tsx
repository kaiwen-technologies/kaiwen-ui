import * as React from "react"
import { FileTextIcon, FolderIcon, InfoIcon, InboxIcon, XIcon } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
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
} from "@kaiwen/ui"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@kaiwen/ui/chart"
import { Response } from "@kaiwen/ui/response"

export const AlertExample = () => (
  <Alert className="max-w-96">
    <InfoIcon />
    <AlertTitle>You are offline</AlertTitle>
    <AlertDescription>Changes are saved here and synced later.</AlertDescription>
  </Alert>
)
export const AspectRatioExample = () => (
  <div className="w-64">
    <AspectRatio
      ratio={16 / 9}
      className="bg-muted text-muted-foreground flex items-center justify-center rounded-md text-sm"
    >
      16 : 9
    </AspectRatio>
  </div>
)
export const AvatarExample = () => (
  <Avatar>
    <AvatarFallback>AL</AvatarFallback>
  </Avatar>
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
  <Card className="w-full max-w-80">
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
  <Carousel className="mx-12 w-full max-w-56" aria-label="Highlights">
    <CarouselContent>
      {["Notes", "Agents", "Audio"].map((s) => (
        <CarouselItem key={s}>
          <div className="bg-muted flex h-28 items-center justify-center rounded-md text-sm">{s}</div>
        </CarouselItem>
      ))}
    </CarouselContent>
    <CarouselPrevious />
    <CarouselNext />
  </Carousel>
)
export const ChartExample = () => (
  <ChartContainer
    config={{ runs: { label: "Runs", color: "var(--chart-1)" } }}
    className="h-40 w-full max-w-md"
  >
    <BarChart
      accessibilityLayer
      data={[
        { day: "Mon", runs: 18 },
        { day: "Tue", runs: 31 },
        { day: "Wed", runs: 24 },
        { day: "Thu", runs: 39 },
        { day: "Fri", runs: 28 },
      ]}
    >
      <CartesianGrid vertical={false} />
      <XAxis dataKey="day" tickLine={false} axisLine={false} />
      <ChartTooltip content={<ChartTooltipContent />} />
      <Bar dataKey="runs" fill="var(--color-runs)" radius={3} />
    </BarChart>
  </ChartContainer>
)
export function DataTableExample() {
  const columns: ColumnDef<{ id: string; name: string; status: string }>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "status", header: "Status" },
  ]
  const data = [
    { id: "1", name: "Atlas", status: "Active" },
    { id: "2", name: "Beacon", status: "Paused" },
    { id: "3", name: "Cinder", status: "Active" },
  ]
  return <DataTable label="Projects" columns={columns} data={data} getRowId={(r) => r.id} selectable />
}
export const TableExample = () => (
  <Table aria-label="Invoices">
    <TableHeader>
      <TableRow>
        <TableHead>Invoice</TableHead>
        <TableHead className="text-end">Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>March 2026</TableCell>
        <TableCell className="text-end tabular-nums">$48.00</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>February 2026</TableCell>
        <TableCell className="text-end tabular-nums">$48.00</TableCell>
      </TableRow>
    </TableBody>
  </Table>
)
export const DirectionExample = () => (
  <DirectionProvider dir="rtl">
    <div dir="rtl" className="flex items-center gap-2">
      <Switch aria-label="إشعارات" defaultChecked />
      <span className="text-sm">إشعارات</span>
    </div>
  </DirectionProvider>
)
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
  <Item variant="outline" className="max-w-96">
    <ItemMedia variant="icon">
      <FolderIcon />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>Research</ItemTitle>
      <ItemDescription>14 files</ItemDescription>
    </ItemContent>
    <ItemActions>
      <Button variant="outline" size="sm">
        Open
      </Button>
    </ItemActions>
  </Item>
)
export const KbdExample = () => (
  <KbdGroup>
    <Kbd>Ctrl</Kbd>
    <Kbd>K</Kbd>
  </KbdGroup>
)
export const ProgressExample = () => <Progress value={62} aria-label="Upload" className="w-56" />
export const SpinnerExample = () => <Spinner />
export const SkeletonExample = () => (
  <div aria-hidden className="grid w-56 gap-2">
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-4" />
    <Skeleton className="h-4 w-4/5" />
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
  <ScrollArea className="h-32 w-56 rounded-md border">
    <ul className="p-2 text-sm">
      {Array.from({ length: 20 }, (_, i) => (
        <li key={i} className="py-1">
          Note {i + 1}
        </li>
      ))}
    </ul>
  </ScrollArea>
)
export const ResizableExample = () => (
  <ResizablePanelGroup orientation="horizontal" className="h-32 max-w-md rounded-md border">
    <ResizablePanel defaultSize="35%" className="p-2 text-sm">
      Files
    </ResizablePanel>
    <ResizableHandle aria-label="Resize files" />
    <ResizablePanel className="p-2 text-sm">Editor</ResizablePanel>
  </ResizablePanelGroup>
)
export const TypographyExample = () => (
  <div className="grid gap-2">
    <Text variant="title">Release notes</Text>
    <Text variant="heading">Fixed</Text>
    <Text>Opening a large file no longer blocks typing.</Text>
    <Text variant="caption">12 March 2026</Text>
  </div>
)
export const CodeBlockExample = () => (
  <CodeBlock className="w-full max-w-md">
    <CodeBlockHeader>
      <CodeBlockTitle>theme.ts</CodeBlockTitle>
      <CodeBlockActions>
        <CodeBlockCopyButton value={`export const density = "compact"`} />
      </CodeBlockActions>
    </CodeBlockHeader>
    <CodeBlockContent>{`export const density = "compact"`}</CodeBlockContent>
  </CodeBlock>
)
export const AttachmentExample = () => (
  <Attachment className="w-full max-w-72">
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
  <div className="grid w-full max-w-80 gap-2">
    <Bubble variant="muted">
      <BubbleContent>The build finished in 42 seconds.</BubbleContent>
    </Bubble>
    <Bubble align="end">
      <BubbleContent>Deploy it.</BubbleContent>
    </Bubble>
  </div>
)
export const MarkerExample = () => (
  <Marker variant="separator">
    <MarkerContent>Today</MarkerContent>
  </Marker>
)
export const MessageExample = () => (
  <Message>
    <MessageAvatar>
      <Avatar>
        <AvatarFallback>K</AvatarFallback>
      </Avatar>
    </MessageAvatar>
    <MessageContent>
      <Bubble variant="muted">
        <BubbleContent>Two tests failed. I can fix both.</BubbleContent>
      </Bubble>
    </MessageContent>
  </Message>
)
export const MessageScrollerExample = () => (
  <div className="h-48 w-full max-w-80 rounded-md border">
    <MessageScrollerProvider>
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent className="gap-2 p-2">
            {Array.from({ length: 12 }, (_, i) => (
              <MessageScrollerItem key={i} messageId={`m${i}`}>
                <Bubble variant="muted">
                  <BubbleContent>Message {i + 1}</BubbleContent>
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
    <Questionnaire
      className="max-w-96"
      defaultItem="scope"
      items={items}
      onSubmit={() => setAnswer("Answers sent.")}
    >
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
