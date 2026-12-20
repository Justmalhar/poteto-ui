"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { BotIcon, LibraryIcon, MessageSquareIcon, SquarePenIcon } from "lucide-react"

const items = [
  { label: "New chat", icon: SquarePenIcon },
  { label: "Chats", icon: MessageSquareIcon, active: true },
  { label: "Library", icon: LibraryIcon },
  { label: "Agents", icon: BotIcon },
]

export default function SidebarCollapsible() {
  return (
    <SidebarProvider className="relative h-[360px] min-h-0 w-full max-w-xl overflow-hidden rounded-xl bg-sidebar">
      <Sidebar collapsible="icon" className="absolute h-full group-data-[side=left]:border-r-0">
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {items.map(({ label, icon: Icon, active }) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton tooltip={label} isActive={active}>
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="m-2 rounded-lg shadow-ring">
        <header className="flex h-12 items-center gap-2 px-2">
          <SidebarTrigger />
          <span className="text-ui font-medium">Quarterly pricing analysis</span>
        </header>
        <p className="px-4 text-ui text-muted-foreground">Press the panel icon or ⌘B to fold the rail to icons. Hover an icon to see its name.</p>
      </SidebarInset>
    </SidebarProvider>
  )
}
