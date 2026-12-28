import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  ActionSheet,
  AgentStatus,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  AppHeader,
  AspectRatio,
  AudioLevels,
  AudioRecorder,
  Avatar,
  AvatarFallback,
  Badge,
  BottomSheet,
  BottomTabBar,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChatComposer,
  ChatList,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  FilePicker,
  FloatingActionButton,
  FormField,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Icon,
  IconButton,
  Input,
  KeyboardAwareForm,
  Label,
  ListItem,
  MediaPicker,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  MessageBubble,
  NativeOnlyAnimatedView,
  NavigationDrawer,
  NavigationHeader,
  Picker,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  PullToRefresh,
  RadioGroup,
  RadioGroupItem,
  SafeAreaContainer,
  SearchBar,
  SearchScreen,
  SectionList,
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  SettingsRow,
  Skeleton,
  StatusIndicator,
  SwipeableRow,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  ThemeProvider,
  ToastProvider,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TopTabs,
  useToast,
  VoiceInput,
} from "@kaiwen-ui/native"
import { demoRecorder, demoSpeech, levels } from "@kaiwen-ui/native/templates"
import {
  BellIcon,
  BoldIcon,
  CircleAlertIcon,
  FileTextIcon,
  HomeIcon,
  InfoIcon,
  ItalicIcon,
  MessageCircleIcon,
  MicIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  TrashIcon,
} from "lucide-react-native"
import * as React from "react"
import { View } from "react-native"
import { FadeIn } from "react-native-reanimated"

const notes = [
  { title: "Release plan", text: "Changed 5 minutes ago" },
  { title: "Interview notes", text: "Changed today at 09:20" },
  { title: "Roadmap", text: "Changed yesterday" },
  { title: "Ideas", text: "Changed on 2 March" },
]
function SaveButton() {
  const toast = useToast()
  return (
    <Button onPress={() => toast({ title: "Note saved", variant: "success" })}>
      <Text>Save note</Text>
    </Button>
  )
}
export const AccordionExample = () => (
  <Accordion type="single" collapsible defaultValue="a">
    {[
      ["a", "Can I work offline?", "Yes. Changes sync when you reconnect."],
      ["b", "Can I export my notes?", "Notes export as Markdown files."],
      ["c", "Who can see a shared note?", "Only people in the workspace."],
    ].map(([id, title, text]) => (
      <AccordionItem key={id} value={id!}>
        <AccordionTrigger>
          <Text>{title}</Text>
        </AccordionTrigger>
        <AccordionContent>
          <Text>{text}</Text>
        </AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
)
export const AlertExample = () => (
  <View className="gap-3">
    <Alert icon={InfoIcon}>
      <AlertTitle>You are offline</AlertTitle>
      <AlertDescription>Changes are saved on this device.</AlertDescription>
    </Alert>
    <Alert icon={CircleAlertIcon} variant="destructive">
      <AlertTitle>The payment did not go through</AlertTitle>
      <AlertDescription>Check the card number and try again.</AlertDescription>
    </Alert>
  </View>
)
export const AlertDialogExample = () => (
  <AlertDialog>
    <AlertDialogTrigger asChild>
      <Button variant="destructive">
        <Text>Delete project</Text>
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>
          <Text>Keep project</Text>
        </AlertDialogCancel>
        <AlertDialogAction>
          <Text>Delete project</Text>
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
)
export const AspectRatioExample = () => (
  <AspectRatio ratio={16 / 9} className="items-center justify-center rounded-md bg-muted">
    <Text>16 : 9</Text>
  </AspectRatio>
)
export const AvatarExample = () => (
  <View className="gap-3">
    {[
      ["AA", "Ada Aksoy", "Owner"],
      ["DK", "Deniz Kaya", "Editor"],
    ].map(([short, name, role]) => (
      <View key={name} className="flex-row items-center gap-3">
        <Avatar alt={name!}>
          <AvatarFallback>
            <Text>{short}</Text>
          </AvatarFallback>
        </Avatar>
        <View>
          <Text className="font-medium">{name}</Text>
          <Text className="text-sm text-muted-foreground">{role}</Text>
        </View>
      </View>
    ))}
  </View>
)
export const BadgeExample = () => (
  <View className="flex-row gap-2">
    <Badge>
      <Text>New</Text>
    </Badge>
    <Badge variant="secondary">
      <Text>Draft</Text>
    </Badge>
    <Badge variant="outline">
      <Text>v2.1</Text>
    </Badge>
  </View>
)
export const ButtonExample = () => (
  <View className="gap-2">
    <Button>
      <Text>Save changes</Text>
    </Button>
    <Button variant="outline">
      <Text>Cancel</Text>
    </Button>
    <Button variant="destructive">
      <Text>Delete</Text>
    </Button>
  </View>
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
  </Card>
)
export function CheckboxExample() {
  const [on, setOn] = React.useState<string[]>(["updates"])
  const toggle = (id: string) => setOn(on.includes(id) ? on.filter((v) => v !== id) : [...on, id])
  return (
    <View className="gap-4">
      {[
        ["updates", "Install updates automatically"],
        ["beta", "Include beta versions"],
      ].map(([id, label]) => (
        <View key={id} className="flex-row items-center gap-3">
          <Checkbox aria-labelledby={id} checked={on.includes(id!)} onCheckedChange={() => toggle(id!)} />
          <Label nativeID={id} onPress={() => toggle(id!)}>
            {label}
          </Label>
        </View>
      ))}
    </View>
  )
}
export const CollapsibleExample = () => (
  <Collapsible>
    <CollapsibleTrigger asChild>
      <Button variant="ghost">
        <Text>Advanced options</Text>
      </Button>
    </CollapsibleTrigger>
    <CollapsibleContent>
      <Text className="p-3">Set a custom proxy.</Text>
    </CollapsibleContent>
  </Collapsible>
)
export const ContextMenuExample = () => (
  <ContextMenu>
    <ContextMenuTrigger className="h-24 items-center justify-center rounded-md border border-border">
      <Text>Press and hold</Text>
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem>
        <Text>Open</Text>
      </ContextMenuItem>
      <ContextMenuItem variant="destructive">
        <Text>Delete</Text>
      </ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
)
export const DialogExample = () => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="outline">
        <Text>Rename</Text>
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Rename workspace</DialogTitle>
        <DialogDescription>Everyone sees the new name.</DialogDescription>
      </DialogHeader>
      <Input aria-label="Name" defaultValue="Atlas" />
    </DialogContent>
  </Dialog>
)
export const DropdownMenuExample = () => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline">
        <Text>File</Text>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem>
        <Text>Rename</Text>
      </DropdownMenuItem>
      <DropdownMenuItem variant="destructive">
        <Text>Delete</Text>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)
export const HoverCardExample = () => (
  <HoverCard>
    <HoverCardTrigger asChild>
      <Button variant="link">
        <Text>Release checklist</Text>
      </Button>
    </HoverCardTrigger>
    <HoverCardContent>
      <Text>12 of 15 items done.</Text>
    </HoverCardContent>
  </HoverCard>
)
export const IconExample = () => (
  <View className="flex-row justify-center gap-5">
    <Icon as={InfoIcon} className="size-6" />
    <Icon as={MicIcon} className="size-6 text-brand" />
    <Icon as={BellIcon} className="size-6 text-muted-foreground" />
    <Icon as={TrashIcon} className="size-6 text-destructive" />
  </View>
)
export const InputExample = () => (
  <Input
    aria-label="Email"
    keyboardType="email-address"
    autoCapitalize="none"
    placeholder="name@example.com"
  />
)
export const LabelExample = () => (
  <View className="gap-1.5">
    <Label nativeID="name">Workspace name</Label>
    <Input aria-labelledby="name" defaultValue="Atlas" />
  </View>
)
export function MenubarExample() {
  const [v, setV] = React.useState<string | undefined>("")
  return (
    <Menubar value={v} onValueChange={setV}>
      <MenubarMenu value="file">
        <MenubarTrigger>
          <Text>File</Text>
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <Text>New window</Text>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
export const NativeOnlyAnimatedViewExample = () => (
  <NativeOnlyAnimatedView entering={FadeIn}>
    <Text>Fades in on iOS and Android.</Text>
  </NativeOnlyAnimatedView>
)
export const PopoverExample = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">
        <Text>Share</Text>
      </Button>
    </PopoverTrigger>
    <PopoverContent>
      <Text>Only this workspace can open the link.</Text>
    </PopoverContent>
  </Popover>
)
export const ProgressExample = () => (
  <View className="gap-2">
    <View className="flex-row justify-between">
      <Text>Uploading report.pdf</Text>
      <Text className="text-muted-foreground">62%</Text>
    </View>
    <Progress value={62} aria-label="Upload" />
  </View>
)
export function RadioGroupExample() {
  const [v, setV] = React.useState("system")
  return (
    <RadioGroup value={v} onValueChange={setV} aria-label="Theme">
      {["light", "dark", "system"].map((o) => (
        <View key={o} className="flex-row items-center gap-3">
          <RadioGroupItem value={o} aria-labelledby={`theme-${o}`} />
          <Label nativeID={`theme-${o}`} onPress={() => setV(o)}>
            {o}
          </Label>
        </View>
      ))}
    </RadioGroup>
  )
}
export const SelectExample = () => (
  <Select defaultValue={{ value: "en", label: "English" }}>
    <SelectTrigger aria-label="Language">
      <SelectValue placeholder="Language" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="en" label="English" />
      <SelectItem value="tr" label="Türkçe" />
    </SelectContent>
  </Select>
)
export const SeparatorExample = () => (
  <View className="gap-3">
    <Text className="font-medium">Atlas</Text>
    <Text className="text-sm text-muted-foreground">Design system for web, desktop and mobile.</Text>
    <Separator />
    <View className="h-5 flex-row items-center gap-3">
      <Text>Edit</Text>
      <Separator orientation="vertical" />
      <Text>Preview</Text>
      <Separator orientation="vertical" />
      <Text>History</Text>
    </View>
  </View>
)
export const SkeletonExample = () => (
  <View aria-hidden className="flex-row gap-3">
    <Skeleton className="size-10 rounded-full" />
    <View className="flex-1 gap-2">
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </View>
  </View>
)
export function SwitchExample() {
  const [v, setV] = React.useState(true)
  return (
    <View className="flex-row items-center justify-between">
      <Text>Check spelling</Text>
      <Switch aria-label="Check spelling" checked={v} onCheckedChange={setV} />
    </View>
  )
}
export function TabsExample() {
  const [v, setV] = React.useState("preview")
  return (
    <Tabs value={v} onValueChange={setV}>
      <TabsList>
        <TabsTrigger value="preview">
          <Text>Preview</Text>
        </TabsTrigger>
        <TabsTrigger value="source">
          <Text>Source</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="preview">
        <Text className="p-2">Rendered note</Text>
      </TabsContent>
      <TabsContent value="source">
        <Text className="p-2"># Note</Text>
      </TabsContent>
    </Tabs>
  )
}
export const TextExample = () => (
  <View className="gap-1">
    <Text className="text-xl font-semibold">Release notes</Text>
    <Text>Opening a large file no longer blocks typing.</Text>
  </View>
)
export const TextareaExample = () => <Textarea aria-label="Description" placeholder="Describe the change" />
export function ToggleExample() {
  const [on, setOn] = React.useState(["bold"])
  return (
    <View className="flex-row justify-center gap-2">
      {(
        [
          ["bold", "Bold", BoldIcon],
          ["italic", "Italic", ItalicIcon],
        ] as const
      ).map(([id, label, icon]) => (
        <Toggle
          key={id}
          aria-label={label}
          pressed={on.includes(id)}
          onPressedChange={(v) => setOn(v ? [...on, id] : on.filter((o) => o !== id))}
        >
          <Icon as={icon} className="size-4" />
        </Toggle>
      ))}
    </View>
  )
}
export function ToggleGroupExample() {
  const [v, setV] = React.useState(["bold"])
  return (
    <View className="items-center">
      <ToggleGroup type="multiple" variant="outline" value={v} onValueChange={setV}>
        <ToggleGroupItem value="bold" aria-label="Bold" isFirst>
          <Icon as={BoldIcon} className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <Icon as={ItalicIcon} className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="search" aria-label="Highlight" isLast>
          <Icon as={SearchIcon} className="size-4" />
        </ToggleGroupItem>
      </ToggleGroup>
    </View>
  )
}
export const TooltipExample = () => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="outline">
        <Text>Sync</Text>
      </Button>
    </TooltipTrigger>
    <TooltipContent>
      <Text>Last synced 2 minutes ago</Text>
    </TooltipContent>
  </Tooltip>
)
export const SafeAreaContainerExample = () => (
  <SafeAreaContainer>
    <View className="flex-1 items-center justify-center gap-1 p-6">
      <Text className="font-medium">Safe area</Text>
      <Text className="text-center text-sm text-muted-foreground">
        Content stays clear of the notch and the home indicator.
      </Text>
    </View>
  </SafeAreaContainer>
)
export const IconButtonExample = () => (
  <View className="flex-row justify-center gap-2">
    <IconButton icon={SearchIcon} label="Search" onPress={() => {}} />
    <IconButton icon={ShareIcon} label="Share" onPress={() => {}} />
    <IconButton icon={PlusIcon} label="New note" onPress={() => {}} />
  </View>
)
export const AppHeaderExample = () => (
  <View className="flex-1">
    <AppHeader
      title="Notes"
      subtitle="4 notes"
      actions={
        <>
          <IconButton icon={SearchIcon} label="Search" onPress={() => {}} />
          <IconButton icon={PlusIcon} label="New note" onPress={() => {}} />
        </>
      }
    />
    {notes.map((n) => (
      <ListItem key={n.title} title={n.title} description={n.text} icon={FileTextIcon} onPress={() => {}} />
    ))}
  </View>
)
export const NavigationHeaderExample = () => (
  <View className="flex-1">
    <NavigationHeader
      title="Release checklist"
      onBack={() => {}}
      actions={<IconButton icon={ShareIcon} label="Share" onPress={() => {}} />}
    />
    <View className="gap-3 p-4">
      {["Freeze the branch", "Read the notes with Deniz", "Publish on Thursday"].map((t) => (
        <Text key={t}>{t}</Text>
      ))}
    </View>
  </View>
)
export function BottomTabBarExample() {
  const [v, setV] = React.useState("home")
  const items = [
    { id: "home", label: "Home", icon: HomeIcon },
    { id: "chat", label: "Chat", icon: MessageCircleIcon, badge: 2 },
    { id: "record", label: "Record", icon: MicIcon },
    { id: "alerts", label: "Alerts", icon: BellIcon },
  ]
  return (
    <View className="flex-1">
      <View className="flex-1 items-center justify-center">
        <Text className="text-lg font-medium">{items.find((i) => i.id === v)?.label}</Text>
      </View>
      <BottomTabBar value={v} onValueChange={setV} items={items} />
    </View>
  )
}
export function TopTabsExample() {
  const [v, setV] = React.useState("all")
  return (
    <View className="flex-1">
      <AppHeader title="Notes" />
      <TopTabs
        value={v}
        onValueChange={setV}
        items={[
          { id: "all", label: "All" },
          { id: "shared", label: "Shared" },
          { id: "archive", label: "Archive" },
        ]}
      />
      {notes.slice(0, { all: 4, shared: 2, archive: 1 }[v]).map((n) => (
        <ListItem key={n.title} title={n.title} description={n.text} />
      ))}
    </View>
  )
}
export const ToolbarExample = () => (
  <View className="flex-1">
    <Text className="flex-1 p-4 leading-6">
      We ship on Thursday. The notes go out in the morning, the build follows after the last check.
    </Text>
    <Toolbar>
      <IconButton icon={BoldIcon} label="Bold" onPress={() => {}} />
      <IconButton icon={ItalicIcon} label="Italic" onPress={() => {}} />
      <IconButton icon={MicIcon} label="Dictate" onPress={() => {}} />
      <IconButton icon={ShareIcon} label="Share" onPress={() => {}} />
    </Toolbar>
  </View>
)
export const FloatingActionButtonExample = () => (
  <View className="flex-1">
    <AppHeader title="Notes" />
    {notes.map((n) => (
      <ListItem key={n.title} title={n.title} description={n.text} />
    ))}
    <FloatingActionButton icon={PlusIcon} label="New note" onPress={() => {}} />
  </View>
)
export function BottomSheetExample() {
  const [open, setOpen] = React.useState(false)
  const [kind, setKind] = React.useState("all")
  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>
        <Text>Filters</Text>
      </Button>
      <BottomSheet open={open} onOpenChange={setOpen} title="Filters">
        <View className="gap-4 p-4">
          <SegmentedControl
            label="Kind"
            value={kind}
            onValueChange={setKind}
            options={[
              { value: "all", label: "All" },
              { value: "notes", label: "Notes" },
              { value: "audio", label: "Audio" },
            ]}
          />
          <Button onPress={() => setOpen(false)}>
            <Text>Show results</Text>
          </Button>
        </View>
      </BottomSheet>
    </>
  )
}
export function NavigationDrawerExample() {
  const [v, setV] = React.useState(false)
  return (
    <>
      <Button variant="outline" onPress={() => setV(true)}>
        <Text>Open menu</Text>
      </Button>
      <NavigationDrawer open={v} onOpenChange={setV} label="Navigation">
        <ListItem title="Home" icon={HomeIcon} onPress={() => setV(false)} />
        <ListItem title="Notes" icon={FileTextIcon} onPress={() => setV(false)} />
        <ListItem title="Alerts" icon={BellIcon} onPress={() => setV(false)} />
      </NavigationDrawer>
    </>
  )
}
export function ActionSheetExample() {
  const [v, setV] = React.useState(false)
  return (
    <>
      <Button variant="outline" onPress={() => setV(true)}>
        <Text>More</Text>
      </Button>
      <ActionSheet
        open={v}
        onOpenChange={setV}
        title="Note"
        actions={[
          { id: "share", label: "Share", icon: ShareIcon, onPress: () => {} },
          { id: "delete", label: "Delete", icon: TrashIcon, destructive: true, onPress: () => {} },
        ]}
      />
    </>
  )
}
export const ToastProviderExample = () => (
  <ToastProvider>
    <SaveButton />
  </ToastProvider>
)
export const ListItemExample = () => (
  <View className="overflow-hidden rounded-lg border border-border">
    {notes.slice(0, 3).map((n) => (
      <ListItem
        key={n.title}
        title={n.title}
        description={n.text}
        icon={FileTextIcon}
        disclosure
        onPress={() => {}}
      />
    ))}
  </View>
)
export function SettingsRowExample() {
  const [alerts, setAlerts] = React.useState(true)
  const [sync, setSync] = React.useState(false)
  return (
    <View className="overflow-hidden rounded-lg border border-border">
      <SettingsRow
        type="switch"
        title="Notifications"
        icon={BellIcon}
        value={alerts}
        onValueChange={setAlerts}
      />
      <SettingsRow type="switch" title="Sync over mobile data" value={sync} onValueChange={setSync} />
    </View>
  )
}
export const SectionListExample = () => (
  <SectionList
    sections={[
      { title: "Today", data: ["Standup", "Release plan"] },
      { title: "Yesterday", data: ["Interview", "Ideas"] },
      { title: "Earlier", data: ["Roadmap", "Budget", "Hiring"] },
    ]}
    keyExtractor={(i) => i}
    renderItem={({ item }) => <ListItem title={item} icon={FileTextIcon} />}
  />
)
export function PullToRefreshExample() {
  const [items, setItems] = React.useState(["Standup", "Interview", "Release plan"])
  return (
    <PullToRefresh
      data={items}
      keyExtractor={(i) => i}
      onRefresh={async () => {
        await new Promise((r) => setTimeout(r, 800))
        setItems([`New note ${items.length - 2}`, ...items])
      }}
      renderItem={({ item }) => <ListItem title={item} icon={FileTextIcon} />}
    />
  )
}
export function SwipeableRowExample() {
  const [items, setItems] = React.useState(["Standup", "Interview", "Release plan"])
  return (
    <View className="flex-1">
      <Text className="p-4 text-sm text-muted-foreground">Swipe a row to delete it.</Text>
      {items.map((title) => (
        <SwipeableRow
          key={title}
          actions={[
            {
              id: "delete",
              label: "Delete",
              icon: TrashIcon,
              destructive: true,
              onPress: () => setItems(items.filter((i) => i !== title)),
            },
          ]}
        >
          <ListItem title={title} icon={FileTextIcon} />
        </SwipeableRow>
      ))}
    </View>
  )
}
export function SearchBarExample() {
  const [v, setV] = React.useState("")
  return <SearchBar value={v} onValueChange={setV} onCancel={() => setV("")} placeholder="Search notes" />
}
export const SearchScreenExample = () => (
  <SearchScreen
    items={["Ankara", "Berlin", "Istanbul", "Izmir", "London", "Seoul", "Tokyo"]}
    getText={(i) => i}
    keyExtractor={(i) => i}
    onCancel={() => {}}
    renderItem={(i) => <ListItem title={i} />}
  />
)
export function SegmentedControlExample() {
  const [v, setV] = React.useState("week")
  return (
    <SegmentedControl
      label="Range"
      value={v}
      onValueChange={setV}
      options={[
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  )
}
export function PickerExample() {
  const [v, setV] = React.useState("small")
  return (
    <Picker
      label="Model"
      value={v}
      onValueChange={setV}
      options={[
        { value: "small", label: "Small", description: "Fast answers" },
        { value: "large", label: "Large" },
      ]}
    />
  )
}
export const KeyboardAwareFormExample = () => (
  <KeyboardAwareForm contentContainerClassName="gap-4 p-4">
    <FormField label="Name">
      <Input defaultValue="Ada Aksoy" />
    </FormField>
    <FormField label="Email">
      <Input keyboardType="email-address" placeholder="name@example.com" />
    </FormField>
    <FormField label="About">
      <Textarea placeholder="A few words about you" />
    </FormField>
    <Button>
      <Text>Save</Text>
    </Button>
  </KeyboardAwareForm>
)
export const FormFieldExample = () => (
  <View className="gap-4">
    <FormField label="Name">
      <Input defaultValue="Sync server" />
    </FormField>
    <FormField label="Endpoint" error="Start the address with https://">
      <Input defaultValue="localhost" />
    </FormField>
  </View>
)
export function FilePickerExample() {
  const [v, setV] = React.useState("")
  return (
    <View className="gap-2">
      <FilePicker
        pick={async () => [{ uri: "file://notes.md", name: "notes.md" }]}
        onPick={([file]) => setV(file?.name ?? "")}
      />
      <Text>{v}</Text>
    </View>
  )
}
export function MediaPickerExample() {
  const [v, setV] = React.useState("")
  return (
    <View className="flex-row items-center gap-2">
      <MediaPicker
        sources={{ photo: async () => [{ uri: "file://photo.jpg", name: "photo.jpg" }] }}
        onPick={([file]) => setV(file?.name ?? "")}
      />
      <Text>{v || "Nothing attached"}</Text>
    </View>
  )
}
export function AudioLevelsExample() {
  const [active, setActive] = React.useState(false)
  return (
    <View className="gap-4">
      <AudioLevels levels={levels} bars={40} active={active} className="h-20" />
      <Button variant="outline" onPress={() => setActive(!active)}>
        <Text>{active ? "Show as saved" : "Show as recording"}</Text>
      </Button>
    </View>
  )
}
export const AudioRecorderExample = () => <AudioRecorder adapter={demoRecorder()} onComplete={() => {}} />
export function VoiceInputExample() {
  const [v, setV] = React.useState("")
  return (
    <View className="flex-row items-center gap-2">
      <VoiceInput adapter={demoSpeech("Move the review to Thursday")} onTranscript={setV} />
      <Text>{v || "Press to speak"}</Text>
    </View>
  )
}
export const StatusIndicatorExample = () => (
  <View className="gap-3">
    <StatusIndicator status="running" label="Running tests" />
    <StatusIndicator status="success" label="Build finished" />
    <StatusIndicator status="waiting" label="Waiting for approval" />
    <StatusIndicator status="error" label="Could not sync" />
  </View>
)
export const AgentStatusExample = () => (
  <AgentStatus
    agent={{
      id: "lead",
      name: "Lead",
      status: "running",
      detail: "Planning",
      children: [{ id: "tests", name: "Tests", status: "waiting" }],
    }}
  />
)
export const MessageBubbleExample = () => (
  <View className="gap-3">
    <MessageBubble message={{ id: "1", role: "user", content: "Did the build finish?" }} />
    <MessageBubble
      message={{ id: "2", role: "assistant", content: "Yes, in 42 seconds. All tests passed." }}
    />
  </View>
)
export const ChatListExample = () => (
  <ChatList
    messages={[
      { id: "1", role: "user", content: "Why did the build fail?" },
      { id: "2", role: "assistant", content: "A snapshot changed in the header test." },
      { id: "3", role: "user", content: "Is that on purpose?" },
      { id: "4", role: "assistant", content: "Yes, the header follows the density now. I can update it." },
    ]}
  />
)
export function ChatComposerExample() {
  const [v, setV] = React.useState("")
  const [sent, setSent] = React.useState(["Did the build finish?"])
  return (
    <View className="flex-1">
      <ChatList messages={sent.map((content, i) => ({ id: String(i), role: "user", content }))} />
      <ChatComposer
        value={v}
        onValueChange={setV}
        onSend={() => {
          setSent([...sent, v])
          setV("")
        }}
      />
    </View>
  )
}
export const ThemeProviderExample = () => (
  <ThemeProvider defaults={{ mode: "dark" }}>
    <View className="gap-3 rounded-lg border border-border bg-background p-4">
      <Text>Every class name in here follows this theme.</Text>
      <Button>
        <Text>Save changes</Text>
      </Button>
    </View>
  </ThemeProvider>
)
