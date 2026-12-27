import * as React from "react"
import { CalendarIcon, FileTextIcon, SettingsIcon } from "lucide-react"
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
  Toaster,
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
} from "@kaiwen/ui"

export const AccordionExample = () => (
  <Accordion type="single" collapsible defaultValue="offline" className="w-full max-w-96">
    <AccordionItem value="offline">
      <AccordionTrigger>Can I work offline?</AccordionTrigger>
      <AccordionContent>Yes. Changes are kept on this device and sent when you reconnect.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="export">
      <AccordionTrigger>Can I export my notes?</AccordionTrigger>
      <AccordionContent>Notes export as Markdown files, including attachments.</AccordionContent>
    </AccordionItem>
  </Accordion>
)
export const CollapsibleExample = () => (
  <Collapsible className="w-full max-w-72">
    <CollapsibleTrigger asChild>
      <Button variant="ghost" size="sm">
        Advanced options
      </Button>
    </CollapsibleTrigger>
    <CollapsibleContent className="text-muted-foreground px-2 pt-2 text-sm">
      Set a custom proxy and certificate.
    </CollapsibleContent>
  </Collapsible>
)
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
        <Button>Rename</Button>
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
    </SheetContent>
  </Sheet>
)
export const DrawerExample = () => (
  <Drawer>
    <DrawerTrigger asChild>
      <Button variant="outline">Filters</Button>
    </DrawerTrigger>
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Drag down to close.</DrawerDescription>
      </DrawerHeader>
    </DrawerContent>
  </Drawer>
)
export const PopoverExample = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button variant="outline">Share</Button>
    </PopoverTrigger>
    <PopoverContent aria-label="Share" className="w-64 text-sm">
      Only people in this workspace can open the link.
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
    <DropdownMenuContent align="start">
      <DropdownMenuItem>
        Rename<DropdownMenuShortcut>F2</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>Duplicate</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)
export const ContextMenuExample = () => (
  <ContextMenu>
    <ContextMenuTrigger className="text-muted-foreground flex h-24 w-full max-w-72 items-center justify-center rounded-md border border-dashed text-sm">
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
  <Command className="max-w-80 rounded-md border" label="Commands">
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
        <CommandItem>
          <SettingsIcon />
          Settings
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
        <NavigationMenuContent className="w-64">
          <NavigationMenuLink href="#editor">Editor</NavigationMenuLink>
          <NavigationMenuLink href="#agents">Agents</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
)
export const BreadcrumbExample = () => (
  <Breadcrumb>
    <BreadcrumbList>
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
      <PaginationItem>
        <PaginationLink href="#1">1</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#2" isActive>
          2
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="#3" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
)
export const TabsExample = () => (
  <Tabs defaultValue="preview" className="w-full max-w-80">
    <TabsList>
      <TabsTrigger value="preview">Preview</TabsTrigger>
      <TabsTrigger value="source">Source</TabsTrigger>
    </TabsList>
    <TabsContent value="preview" className="p-2 text-sm">
      Rendered note
    </TabsContent>
    <TabsContent value="source" className="p-2 font-mono text-xs">
      # Note
    </TabsContent>
  </Tabs>
)
export const SidebarExample = () => (
  <SidebarProvider className="h-56 min-h-0 overflow-hidden rounded-md border">
    <Sidebar collapsible="none">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>
                  <FileTextIcon />
                  Notes
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton>
                  <CalendarIcon />
                  Calendar
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
    <SidebarInset className="p-2">
      <SidebarTrigger />
    </SidebarInset>
  </SidebarProvider>
)
export const SonnerExample = () => (
  <>
    <Button
      variant="outline"
      onClick={() => toast.success("Note saved", { description: "Synced to 2 devices." })}
    >
      Save note
    </Button>
    <Toaster />
  </>
)
