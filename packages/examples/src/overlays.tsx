import * as React from "react"
import { CalendarIcon, FileTextIcon, SettingsIcon, ChevronsUpDownIcon } from "lucide-react"
import { toast } from "sonner"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Field,
  FieldLabel,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  DialogClose,
  SheetFooter,
  DrawerFooter,
  Checkbox,
  Label,
  CopyButton,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  navigationMenuTriggerStyle,
  CommandSeparator,
  PaginationEllipsis,
  SidebarHeader,
  SidebarMenuBadge,
  KaiwenLogo,
} from "@kaiwen-ui/web"

export const AccordionExample = () => (
  <Accordion type="single" collapsible defaultValue="offline">
    <AccordionItem value="offline">
      <AccordionTrigger>Can I work offline?</AccordionTrigger>
      <AccordionContent>Yes. Changes are kept on this device and sent when you reconnect.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="export">
      <AccordionTrigger>Can I export my notes?</AccordionTrigger>
      <AccordionContent>Notes export as Markdown files, including attachments.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="share">
      <AccordionTrigger>Who can see a shared note?</AccordionTrigger>
      <AccordionContent>Only people in the workspace, unless you turn on a public link.</AccordionContent>
    </AccordionItem>
  </Accordion>
)
export function CollapsibleExample() {
  const [open, setOpen] = React.useState(false)
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="grid gap-2">
      <div className="flex items-center justify-between text-sm font-medium">
        3 files changed
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={open ? "Show less" : "Show all files"}>
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-3 py-2 font-mono text-xs">src/theme.ts</div>
      <CollapsibleContent className="grid gap-2">
        <div className="rounded-md border px-3 py-2 font-mono text-xs">src/app.tsx</div>
        <div className="rounded-md border px-3 py-2 font-mono text-xs">README.md</div>
      </CollapsibleContent>
    </Collapsible>
  )
}
export const DialogExample = () => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="outline">Rename</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Rename workspace</DialogTitle>
        <DialogDescription>Everyone in the workspace sees the new name.</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel htmlFor="rename">Name</FieldLabel>
        <Input id="rename" defaultValue="Atlas" />
      </Field>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button>Save name</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)
export const AlertDialogExample = () => (
  <AlertDialog>
    <AlertDialogTrigger asChild>
      <Button variant="destructive">Delete project</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>
          All 24 files are removed for everyone. This cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep project</AlertDialogCancel>
        <AlertDialogAction>Delete project</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
)
export const SheetExample = () => (
  <Sheet>
    <SheetTrigger asChild>
      <Button variant="outline">Details</Button>
    </SheetTrigger>
    <SheetContent>
      <SheetHeader>
        <SheetTitle>File details</SheetTitle>
        <SheetDescription>roadmap.md, changed 5 minutes ago</SheetDescription>
      </SheetHeader>
      <div className="grid gap-4 px-4">
        <Field>
          <FieldLabel htmlFor="file-name">Name</FieldLabel>
          <Input id="file-name" defaultValue="roadmap.md" />
        </Field>
        <Field>
          <FieldLabel htmlFor="file-tag">Tag</FieldLabel>
          <Input id="file-tag" placeholder="Planning" />
        </Field>
      </div>
      <SheetFooter>
        <Button>Save</Button>
      </SheetFooter>
    </SheetContent>
  </Sheet>
)
export const DrawerExample = () => (
  <Drawer>
    <DrawerTrigger asChild>
      <Button variant="outline">Filters</Button>
    </DrawerTrigger>
    <DrawerContent>
      <div className="mx-auto w-full max-w-sm">
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Drag down to close.</DrawerDescription>
        </DrawerHeader>
        <div className="grid gap-3 px-4">
          {["Notes", "Recordings", "Files"].map((v) => (
            <div key={v} className="flex items-center gap-2">
              <Checkbox id={`filter-${v}`} defaultChecked={v !== "Files"} />
              <Label htmlFor={`filter-${v}`}>{v}</Label>
            </div>
          ))}
        </div>
        <DrawerFooter>
          <Button>Show results</Button>
        </DrawerFooter>
      </div>
    </DrawerContent>
  </Drawer>
)
export const PopoverExample = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">Share</Button>
    </PopoverTrigger>
    <PopoverContent aria-label="Share" className="w-72">
      <PopoverHeader>
        <PopoverTitle>Share this note</PopoverTitle>
        <PopoverDescription>Only people in this workspace can open the link.</PopoverDescription>
      </PopoverHeader>
      <div className="flex gap-2">
        <Input aria-label="Link" readOnly value="https://example.com/n/42" />
        <CopyButton value="https://example.com/n/42" />
      </div>
    </PopoverContent>
  </Popover>
)
export const HoverCardExample = () => (
  <HoverCard>
    <HoverCardTrigger asChild>
      <Button variant="link">Release checklist</Button>
    </HoverCardTrigger>
    <HoverCardContent className="text-sm">12 of 15 items done. Last edited by Ada.</HoverCardContent>
  </HoverCard>
)
export const TooltipExample = () => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="outline">Sync</Button>
    </TooltipTrigger>
    <TooltipContent>Last synced 2 minutes ago</TooltipContent>
  </Tooltip>
)
export const DropdownMenuExample = () => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline">File</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="w-52">
      <DropdownMenuLabel>roadmap.md</DropdownMenuLabel>
      <DropdownMenuItem>
        Rename<DropdownMenuShortcut>F2</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        Duplicate<DropdownMenuShortcut>Ctrl+D</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Atlas</DropdownMenuItem>
          <DropdownMenuItem>Beacon</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)
export const ContextMenuExample = () => (
  <ContextMenu>
    <ContextMenuTrigger className="text-muted-foreground flex h-36 w-full items-center justify-center rounded-md border border-dashed text-sm">
      Right-click here
    </ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem>Open</ContextMenuItem>
      <ContextMenuItem>Open in new tab</ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
)
export const MenubarExample = () => (
  <Menubar aria-label="Application menu">
    <MenubarMenu>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>
          New window<MenubarShortcut>Ctrl+N</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>Close</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
    <MenubarMenu>
      <MenubarTrigger>Edit</MenubarTrigger>
      <MenubarContent>
        <MenubarItem>Undo</MenubarItem>
        <MenubarItem>Redo</MenubarItem>
      </MenubarContent>
    </MenubarMenu>
  </Menubar>
)
export const CommandExample = () => (
  <Command className="mx-auto max-w-md rounded-lg border" label="Commands">
    <CommandInput placeholder="Type a command" />
    <CommandList>
      <CommandEmpty>No command found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem>
          <FileTextIcon />
          New note<CommandShortcut>Ctrl+N</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <CalendarIcon />
          Open calendar
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Workspace">
        <CommandItem>
          <SettingsIcon />
          Settings<CommandShortcut>Ctrl+,</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
)
export const NavigationMenuExample = () => (
  <NavigationMenu aria-label="Site">
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Product</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul className="grid w-72 gap-0.5 sm:w-96 sm:grid-cols-2">
            {[
              ["Editor", "Write and link notes."],
              ["Agents", "Hand over routine work."],
              ["Audio", "Record and transcribe."],
              ["Sync", "Keep devices up to date."],
            ].map(([name, text]) => (
              <li key={name}>
                <NavigationMenuLink href={`#${name}`} className="flex-col items-start gap-0.5">
                  <span className="font-medium">{name}</span>
                  <span className="text-muted-foreground text-xs">{text}</span>
                </NavigationMenuLink>
              </li>
            ))}
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Learn</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul className="grid w-56 gap-0.5">
            <li>
              <NavigationMenuLink href="#guides">Guides</NavigationMenuLink>
            </li>
            <li>
              <NavigationMenuLink href="#shortcuts">Keyboard shortcuts</NavigationMenuLink>
            </li>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#pricing" className={navigationMenuTriggerStyle()}>
          Pricing
        </NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
)
export const BreadcrumbExample = () => (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="#home">Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Atlas</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
)
export const PaginationExample = () => (
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious href="#1" />
      </PaginationItem>
      {[1, 2, 3].map((n) => (
        <PaginationItem key={n}>
          <PaginationLink href={`#${n}`} isActive={n === 2}>
            {n}
          </PaginationLink>
        </PaginationItem>
      ))}
      <PaginationItem>
        <PaginationEllipsis />
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="#3" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
)
export const TabsExample = () => (
  <Tabs defaultValue="account">
    <TabsList>
      <TabsTrigger value="account">Account</TabsTrigger>
      <TabsTrigger value="password">Password</TabsTrigger>
      <TabsTrigger value="devices">Devices</TabsTrigger>
    </TabsList>
    <TabsContent value="account" className="grid gap-4 pt-3">
      <Field>
        <FieldLabel htmlFor="tab-name">Name</FieldLabel>
        <Input id="tab-name" defaultValue="Ada Aksoy" />
      </Field>
      <Button className="justify-self-start">Save</Button>
    </TabsContent>
    <TabsContent value="password" className="grid gap-4 pt-3">
      <Field>
        <FieldLabel htmlFor="tab-password">New password</FieldLabel>
        <Input id="tab-password" type="password" />
      </Field>
      <Button className="justify-self-start">Change password</Button>
    </TabsContent>
    <TabsContent value="devices" className="text-muted-foreground pt-3 text-sm">
      Two devices are signed in.
    </TabsContent>
  </Tabs>
)
export const SidebarExample = () => (
  <SidebarProvider className="relative h-80 min-h-0 overflow-hidden rounded-lg border [&_[data-slot=sidebar-container]]:absolute [&_[data-slot=sidebar-container]]:h-full">
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <KaiwenLogo aria-hidden />
              <span className="font-medium">Atlas</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>
                  <FileTextIcon />
                  <span>Notes</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>24</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <CalendarIcon />
                  <span>Calendar</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <SettingsIcon />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
    <SidebarInset className="min-h-0">
      <header className="flex h-(--k-toolbar) items-center gap-2 border-b px-2 text-sm font-medium">
        <SidebarTrigger />
        Notes
      </header>
      <p className="text-muted-foreground p-4 text-sm">Choose a note to read it here.</p>
    </SidebarInset>
  </SidebarProvider>
)
export const SonnerExample = () => (
  <div className="flex flex-wrap justify-center gap-2">
    {/* The app has one <Toaster /> near its root. */}
    <Button
      variant="outline"
      onClick={() => toast.success("Note saved", { description: "Synced to 2 devices." })}
    >
      Save note
    </Button>
    <Button
      variant="outline"
      onClick={() =>
        toast("Note deleted", { action: { label: "Undo", onClick: () => toast("Note restored") } })
      }
    >
      Delete note
    </Button>
    <Button
      variant="outline"
      onClick={() => toast.error("Could not sync", { description: "Check your connection." })}
    >
      Fail to sync
    </Button>
  </div>
)
