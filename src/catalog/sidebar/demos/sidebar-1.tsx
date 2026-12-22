"use client"

import * as React from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { EllipsisIcon, SquarePenIcon } from "lucide-react"

const groups = [
  { label: "Today", chats: ["Quarterly pricing analysis", "Rewrite onboarding email"] },
  { label: "Yesterday", chats: ["Debug flaky checkout test", "Trip plan for Kyoto", "Compare vector databases"] },
  { label: "Previous 7 days", chats: ["Summarise board deck", "SQL for churn cohort"] },
]

export default function SidebarChatHistory() {
  const [active, setActive] = React.useState(groups[0].chats[0])

  return (
    <SidebarProvider className="h-[440px] min-h-0 w-auto overflow-hidden rounded-xl">
      <Sidebar collapsible="none" className="h-full">
        <SidebarHeader className="flex-row items-center justify-between ps-4 pe-3 pt-3">
          <span className="text-label font-medium">Poteto</span>
          <Button variant="ghost" size="icon-sm" aria-label="New chat" className="text-ink-3 hover:text-foreground">
            <SquarePenIcon />
          </Button>
        </SidebarHeader>
        <SidebarContent>
          {groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarMenu>
                {group.chats.map((chat) => (
                  <SidebarMenuItem key={chat}>
                    <SidebarMenuButton isActive={chat === active} onClick={() => setActive(chat)}>
                      <span>{chat}</span>
                    </SidebarMenuButton>
                    <SidebarMenuAction showOnHover aria-label={`More for ${chat}`}>
                      <EllipsisIcon />
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}
