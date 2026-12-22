"use client"

import { PotetoMark } from "@/components/templates/poteto-mark"
import * as React from "react"
import { PanelLeftCloseIcon, PanelLeftOpenIcon, SearchIcon, SearchXIcon, SquarePenIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { THREADS, THREAD_GROUPS, THREAD_USER, type ThreadSummary, type ThreadUser } from "@/components/templates/thread-list-data"
import { ThreadListRow } from "@/components/templates/thread-list-row"

function useControlled<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = React.useState(initial)
  const current = value === undefined ? inner : value
  const set = (next: T) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return [current, set] as const
}

type ThreadListProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  threads?: ThreadSummary[]
  defaultThreads?: ThreadSummary[]
  onThreadsChange?: (threads: ThreadSummary[]) => void
  /** Controlled id of the highlighted chat. Pass null when no chat is open. */
  activeId?: string | null
  defaultActiveId?: string | null
  onSelectThread?: (thread: ThreadSummary) => void
  onNewChat?: () => void
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** Shows the collapse button and allows the icon rail. Turn off inside a sheet. */
  collapsible?: boolean
  productName?: string
  user?: ThreadUser
  /** Renders toasts into this element, such as a slot in the main pane, instead of along the sidebar's bottom edge. */
  toastContainer?: HTMLElement | null
}

function ThreadList({
  threads: threadsProp,
  defaultThreads = THREADS,
  onThreadsChange,
  activeId: activeProp,
  defaultActiveId = defaultThreads[0]?.id,
  onSelectThread,
  onNewChat,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = true,
  productName = "Poteto",
  user = THREAD_USER,
  toastContainer,
  className,
  ...props
}: ThreadListProps) {
  const [threads, setThreads] = useControlled(threadsProp, defaultThreads, onThreadsChange)
  const [activeId, setActiveId] = useControlled<string | null>(activeProp, defaultActiveId ?? null)
  const [collapsedState, setCollapsed] = useControlled(collapsedProp, defaultCollapsed, onCollapsedChange)
  const collapsed = collapsible && collapsedState
  const [toasts] = React.useState(createToastManager)
  const [query, setQuery] = React.useState("")
  const [editingId, setEditingId] = React.useState<string>()
  const searchRef = React.useRef<HTMLInputElement>(null)
  const latest = React.useRef(threads)
  React.useEffect(() => {
    latest.current = threads
  })

  const needle = query.trim().toLowerCase()
  const visible = needle ? threads.filter((thread) => thread.title.toLowerCase().includes(needle)) : threads
  const sections = [
    { label: "Pinned", items: visible.filter((thread) => thread.pinned) },
    ...THREAD_GROUPS.map((group) => ({ label: group, items: visible.filter((thread) => !thread.pinned && thread.group === group) })),
  ].filter((section) => section.items.length > 0)

  const update = (id: string, patch: Partial<ThreadSummary>) =>
    setThreads(threads.map((thread) => (thread.id === id ? { ...thread, ...patch } : thread)))

  const remove = (thread: ThreadSummary) => {
    const index = threads.findIndex((item) => item.id === thread.id)
    setThreads(threads.filter((item) => item.id !== thread.id))
    const toastId = toasts.add({
      title: "Chat deleted",
      description: thread.title,
      actionProps: {
        children: "Undo",
        onClick: () => {
          toasts.close(toastId)
          const next = [...latest.current]
          next.splice(Math.min(index, next.length), 0, thread)
          setThreads(next)
        },
      },
    })
  }

  const share = async (thread: ThreadSummary) => {
    const link = `https://poteto.chat/share/${thread.id}`
    try {
      await navigator.clipboard.writeText(link)
      toasts.add({ title: "Share link copied", description: link, type: "success" })
    } catch {
      toasts.add({ title: "Could not copy the link", description: link, type: "error" })
    }
  }

  const newChat = () => {
    setActiveId(null)
    onNewChat?.()
  }

  const expandToSearch = () => {
    setCollapsed(false)
    requestAnimationFrame(() => searchRef.current?.focus())
  }

  return (
    <SidebarProvider
      open={!collapsed}
      onOpenChange={(open) => collapsible && setCollapsed(!open)}
      className={cn("relative h-full min-h-0 w-auto", className)}
      {...props}
    >
      <Toaster toastManager={toasts} contained container={toastContainer ?? undefined} className={toastContainer ? undefined : "inset-x-2 bottom-2"}>
        <Sidebar
          collapsible="none"
          data-collapsible={collapsed ? "icon" : ""}
          data-state={collapsed ? "collapsed" : "expanded"}
          className={cn(
            "group overflow-hidden transition-[width] duration-[260ms] ease-out-soft motion-reduce:transition-none",
            collapsed ? "w-(--sidebar-width-icon)" : collapsible ? "w-(--sidebar-width)" : "w-full"
          )}
        >
          {collapsed ? (
            <nav aria-label="Chat history" className="flex h-full flex-col items-center gap-1 py-3">
              <SidebarMenu className="items-center gap-1">
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Expand sidebar" aria-label="Expand sidebar" onClick={() => setCollapsed(false)}>
                    <PanelLeftOpenIcon aria-hidden />
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="New chat" aria-label="New chat" onClick={newChat}>
                    <SquarePenIcon aria-hidden />
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Search chats" aria-label="Search chats" onClick={expandToSearch}>
                    <SearchIcon aria-hidden />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
              <Avatar size="sm" className="mt-auto" aria-label={`${user.name}, ${user.plan} plan`}>
                <AvatarFallback>{user.initials}</AvatarFallback>
              </Avatar>
            </nav>
          ) : (
            <nav aria-label="Chat history" className="flex h-full w-full min-w-(--sidebar-width) flex-col">
              <SidebarHeader className="gap-2 p-3">
                <div className="flex h-8 items-center gap-2 ps-1">
                  <PotetoMark className="size-7 text-signal" />
                  <span className="min-w-0 flex-1 truncate text-label font-medium text-foreground">{productName}</span>
                  {collapsible && (
                    <Button variant="ghost" size="icon-sm" aria-label="Collapse sidebar" onClick={() => setCollapsed(true)} className="text-ink-3 hover:text-foreground">
                      <PanelLeftCloseIcon aria-hidden />
                    </Button>
                  )}
                </div>
                <Button className="w-full" onClick={newChat}>
                  <SquarePenIcon aria-hidden data-icon="inline-start" />
                  New chat
                </Button>
                <div className="relative">
                  <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" />
                  <SidebarInput
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search chats"
                    aria-label="Search chats"
                    className="px-8 [&::-webkit-search-cancel-button]:appearance-none"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        setQuery("")
                        searchRef.current?.focus()
                      }}
                      className="focus-ring hit-area absolute top-1/2 right-1.5 flex size-5 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground"
                    >
                      <XIcon aria-hidden className="size-3.5" />
                    </button>
                  )}
                </div>
              </SidebarHeader>
              <SidebarContent>
                {sections.length === 0 && (
                  <div className="flex flex-col items-center gap-2 px-4 py-10 text-center [--card:var(--sidebar)]">
                    <SearchXIcon aria-hidden className="size-5 text-ink-3" />
                    <p className="text-ui text-foreground">No chats match &ldquo;{query.trim()}&rdquo;</p>
                    <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
                      Clear search
                    </Button>
                  </div>
                )}
                {sections.map((section) => (
                  <SidebarGroup key={section.label} className="py-1">
                    <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
                    <SidebarMenu>
                      {section.items.map((thread) => (
                        <ThreadListRow
                          key={thread.id}
                          thread={thread}
                          active={thread.id === activeId}
                          editing={thread.id === editingId}
                          onSelect={() => {
                            setActiveId(thread.id)
                            onSelectThread?.(thread)
                          }}
                          onStartRename={() => setEditingId(thread.id)}
                          onRename={(title) => {
                            setEditingId(undefined)
                            if (title?.trim() && title.trim() !== thread.title) update(thread.id, { title: title.trim() })
                          }}
                          onTogglePin={() => update(thread.id, { pinned: !thread.pinned })}
                          onShare={() => share(thread)}
                          onDelete={() => remove(thread)}
                        />
                      ))}
                    </SidebarMenu>
                  </SidebarGroup>
                ))}
              </SidebarContent>
              <SidebarFooter className="p-3">
                <div className="flex items-center gap-2.5 px-1 py-1.5">
                  <Avatar size="sm">
                    <AvatarFallback>{user.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-ui font-medium text-foreground">{user.name}</span>
                    <span className="truncate text-caption text-muted-foreground">{user.email}</span>
                  </div>
                  <Badge variant="outline">{user.plan}</Badge>
                </div>
              </SidebarFooter>
            </nav>
          )}
        </Sidebar>
      </Toaster>
    </SidebarProvider>
  )
}

export { ThreadList }
export type { ThreadListProps }
