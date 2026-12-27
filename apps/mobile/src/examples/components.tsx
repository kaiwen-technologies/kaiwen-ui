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
} from "@kaiwen/ui-native"
import { demoRecorder, demoSpeech, levels } from "@kaiwen/ui-native/templates"
import {
  BellIcon,
  BoldIcon,
  FileTextIcon,
  HomeIcon,
  InfoIcon,
  ItalicIcon,
  MicIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  TrashIcon,
} from "lucide-react-native"
import * as React from "react"
import { View } from "react-native"
import { FadeIn } from "react-native-reanimated"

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
    <AccordionItem value="a">
      <AccordionTrigger>
        <Text>Can I work offline?</Text>
      </AccordionTrigger>
      <AccordionContent>
        <Text>Yes. Changes sync when you reconnect.</Text>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
)
export const AlertExample = () => (
  <Alert icon={InfoIcon}>
    <AlertTitle>You are offline</AlertTitle>
    <AlertDescription>Changes are saved on this device.</AlertDescription>
  </Alert>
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
  <Avatar alt="Ada Aksoy">
    <AvatarFallback>
      <Text>AA</Text>
    </AvatarFallback>
  </Avatar>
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
  const [v, setV] = React.useState(true)
  return (
    <View className="flex-row items-center gap-3">
      <Checkbox aria-labelledby="updates" checked={v} onCheckedChange={setV} />
      <Label nativeID="updates" onPress={() => setV(!v)}>
        Install updates automatically
      </Label>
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
  <View className="flex-row gap-3">
    <Icon as={InfoIcon} className="size-5" />
    <Icon as={MicIcon} className="size-5 text-brand" />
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
export const ProgressExample = () => <Progress value={62} aria-label="Upload" />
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
    <Text>Edit</Text>
    <Separator />
    <Text>Preview</Text>
  </View>
)
export const SkeletonExample = () => (
  <View aria-hidden className="gap-2">
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-4 w-full" />
  </View>
)
export function SwitchExample() {
  const [v, setV] = React.useState(true)
  return <Switch aria-label="Check spelling" checked={v} onCheckedChange={setV} />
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
  const [v, setV] = React.useState(false)
  return (
    <Toggle aria-label="Bold" pressed={v} onPressedChange={setV}>
      <Icon as={BoldIcon} className="size-4" />
    </Toggle>
  )
}
export function ToggleGroupExample() {
  const [v, setV] = React.useState(["bold"])
  return (
    <ToggleGroup type="multiple" value={v} onValueChange={setV}>
      <ToggleGroupItem value="bold" aria-label="Bold" isFirst>
        <Icon as={BoldIcon} className="size-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic" isLast>
        <Icon as={ItalicIcon} className="size-4" />
      </ToggleGroupItem>
    </ToggleGroup>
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
  <SafeAreaContainer edges={["top"]} className="flex-none">
    <Text className="p-4">Content clears the notch and home indicator.</Text>
  </SafeAreaContainer>
)
export const IconButtonExample = () => <IconButton icon={SearchIcon} label="Search" onPress={() => {}} />
export const AppHeaderExample = () => (
  <AppHeader
    title="Notes"
    subtitle="24 notes"
    safeArea={false}
    actions={<IconButton icon={SearchIcon} label="Search" onPress={() => {}} />}
  />
)
export const NavigationHeaderExample = () => (
  <NavigationHeader title="Release checklist" safeArea={false} onBack={() => {}} />
)
export function BottomTabBarExample() {
  const [v, setV] = React.useState("home")
  return (
    <BottomTabBar
      value={v}
      onValueChange={setV}
      items={[
        { id: "home", label: "Home", icon: HomeIcon },
        { id: "chat", label: "Chat", icon: MicIcon, badge: 2 },
      ]}
    />
  )
}
export function TopTabsExample() {
  const [v, setV] = React.useState("all")
  return (
    <TopTabs
      value={v}
      onValueChange={setV}
      items={[
        { id: "all", label: "All" },
        { id: "unread", label: "Unread" },
      ]}
    />
  )
}
export const ToolbarExample = () => (
  <Toolbar>
    <IconButton icon={BoldIcon} label="Bold" onPress={() => {}} />
    <IconButton icon={ItalicIcon} label="Italic" onPress={() => {}} />
  </Toolbar>
)
export const FloatingActionButtonExample = () => (
  <View className="h-24">
    <FloatingActionButton icon={PlusIcon} label="New note" onPress={() => {}} />
  </View>
)
export function BottomSheetExample() {
  const [v, setV] = React.useState(false)
  return (
    <>
      <Button variant="outline" onPress={() => setV(true)}>
        <Text>Filters</Text>
      </Button>
      <BottomSheet open={v} onOpenChange={setV} title="Filters">
        <Text className="p-4">Choose what to show.</Text>
      </BottomSheet>
    </>
  )
}
export function NavigationDrawerExample() {
  const [v, setV] = React.useState(false)
  return (
    <>
      <Button variant="outline" onPress={() => setV(true)}>
        <Text>Menu</Text>
      </Button>
      <NavigationDrawer open={v} onOpenChange={setV} label="Navigation">
        <ListItem title="Notes" onPress={() => setV(false)} />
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
  <ListItem
    title="roadmap.md"
    description="Changed 5 minutes ago"
    icon={FileTextIcon}
    disclosure
    onPress={() => {}}
  />
)
export function SettingsRowExample() {
  const [v, setV] = React.useState(true)
  return <SettingsRow type="switch" title="Notifications" icon={BellIcon} value={v} onValueChange={setV} />
}
export const SectionListExample = () => (
  <SectionList
    sections={[
      { title: "Today", data: ["Standup"] },
      { title: "Earlier", data: ["Interview"] },
    ]}
    keyExtractor={(i) => i}
    renderItem={({ item }) => <ListItem title={item} />}
  />
)
export const PullToRefreshExample = () => (
  <PullToRefresh
    data={["Standup", "Interview"]}
    keyExtractor={(i) => i}
    onRefresh={async () => {}}
    renderItem={({ item }) => <ListItem title={item} />}
  />
)
export const SwipeableRowExample = () => (
  <SwipeableRow
    actions={[{ id: "delete", label: "Delete", icon: TrashIcon, destructive: true, onPress: () => {} }]}
  >
    <ListItem title="Swipe to delete" />
  </SwipeableRow>
)
export function SearchBarExample() {
  const [v, setV] = React.useState("")
  return <SearchBar value={v} onValueChange={setV} onCancel={() => setV("")} placeholder="Search notes" />
}
export const SearchScreenExample = () => (
  <View className="h-64">
    <SearchScreen
      items={["Ankara", "Berlin", "Istanbul"]}
      getText={(i) => i}
      keyExtractor={(i) => i}
      onCancel={() => {}}
      renderItem={(i) => <ListItem title={i} />}
    />
  </View>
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
  <View className="h-48">
    <KeyboardAwareForm contentContainerClassName="p-4">
      <FormField label="Email">
        <Input keyboardType="email-address" />
      </FormField>
    </KeyboardAwareForm>
  </View>
)
export const FormFieldExample = () => (
  <FormField label="Endpoint" error="Start the address with https://">
    <Input defaultValue="localhost" />
  </FormField>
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
export const AudioLevelsExample = () => <AudioLevels levels={levels} active className="h-16" />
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
export const StatusIndicatorExample = () => <StatusIndicator status="running" label="Running tests" />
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
  <MessageBubble message={{ id: "1", role: "assistant", content: "The build finished in 42 seconds." }} />
)
export const ChatListExample = () => (
  <View className="h-48">
    <ChatList
      messages={[
        { id: "1", role: "user", content: "Why did the build fail?" },
        { id: "2", role: "assistant", content: "A snapshot changed." },
      ]}
    />
  </View>
)
export function ChatComposerExample() {
  const [v, setV] = React.useState("")
  return <ChatComposer value={v} onValueChange={setV} onSend={() => setV("")} />
}
export const ThemeProviderExample = () => (
  <ThemeProvider defaults={{ mode: "dark" }}>
    <Text>Every className below follows the theme.</Text>
  </ThemeProvider>
)
