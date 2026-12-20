"use client"

import * as React from "react"
import { MessageSquareIcon, SearchIcon, SquarePenIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

type HistoryItem = { id: string; title: string; prompt: string; group: string }

const HISTORY: HistoryItem[] = [
  { id: "h1", title: "Debounce hook for search", prompt: "Write a debounce hook in React for the search box", group: "Today" },
  { id: "h2", title: "Orders query takes 4 seconds", prompt: "Why is my Postgres orders query slow?", group: "Today" },
  { id: "h3", title: "Dedupe the March export", prompt: "Clean the March orders CSV with pandas", group: "Yesterday" },
  { id: "h4", title: "Streaming replies in the client", prompt: "How does token streaming work in a chat UI?", group: "Yesterday" },
  { id: "h5", title: "Memoize the settings form", prompt: "Stop my React settings form from re-rendering", group: "Previous 7 days" },
  { id: "h6", title: "Index for the events table", prompt: "Which index speeds up my events query?", group: "Previous 7 days" },
  { id: "h7", title: "Parse dates in the billing CSV", prompt: "Parse the created_at column in billing.csv with pandas", group: "Previous 30 days" },
]

const GROUPS = ["Today", "Yesterday", "Previous 7 days", "Previous 30 days"]

type WorkspaceHistoryProps = {
  activeId?: string
  onSelect: (item: HistoryItem) => void
  onNewChat: () => void
  mobile: boolean
}

function WorkspaceHistory({ activeId, onSelect, onNewChat, mobile }: WorkspaceHistoryProps) {
  const [query, setQuery] = React.useState("")
  const { setOpenMobile } = useSidebar()
  const needle = query.trim().toLowerCase()
  const items = needle ? HISTORY.filter((item) => item.title.toLowerCase().includes(needle)) : HISTORY

  const pick = (action: () => void) => {
    action()
    setOpenMobile(false)
  }

  return (
    <Sidebar collapsible={mobile ? "offcanvas" : "none"} className={mobile ? undefined : "w-full bg-stage"}>
      <SidebarHeader className="gap-2 p-3">
        <Button variant="secondary" className="justify-start bg-card shadow-ring hover:bg-wash-faint" onClick={() => pick(onNewChat)}>
          <SquarePenIcon aria-hidden data-icon="inline-start" />
          New chat
        </Button>
        <div className="relative">
          <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" />
          <SidebarInput
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chats"
            aria-label="Search chats"
            className="pl-8"
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        {items.length === 0 && <p className="px-4 py-2 text-ui text-muted-foreground">No chats match &ldquo;{query}&rdquo;.</p>}
        {GROUPS.map((group) => {
          const groupItems = items.filter((item) => item.group === group)
          if (groupItems.length === 0) return null
          return (
            <SidebarGroup key={group}>
              <SidebarGroupLabel>{group}</SidebarGroupLabel>
              <SidebarMenu>
                {groupItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton isActive={item.id === activeId} onClick={() => pick(() => onSelect(item))}>
                      <MessageSquareIcon aria-hidden />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
    </Sidebar>
  )
}

export { WorkspaceHistory }
export type { HistoryItem, WorkspaceHistoryProps }
