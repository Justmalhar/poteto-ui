"use client"

import * as React from "react"
import { EllipsisIcon, PencilIcon, PinIcon, PinOffIcon, Share2Icon, Trash2Icon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarInput, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import type { ThreadSummary } from "@/components/templates/thread-list-data"

type ThreadListRowProps = {
  thread: ThreadSummary
  active: boolean
  editing: boolean
  onSelect: () => void
  onStartRename: () => void
  onRename: (title: string | null) => void
  onTogglePin: () => void
  onShare: () => void
  onDelete: () => void
}

function RenameField({ title, onDone }: { title: string; onDone: (title: string | null) => void }) {
  const done = React.useRef(false)
  const finish = (value: string | null) => {
    if (done.current) return
    done.current = true
    onDone(value)
  }
  return (
    <SidebarInput
      autoFocus
      defaultValue={title}
      aria-label="Chat name"
      onFocus={(event) => event.currentTarget.select()}
      onBlur={(event) => finish(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === "Enter") finish(event.currentTarget.value)
        if (event.key === "Escape") {
          // Keeps Escape from also closing a sheet that hosts the list.
          event.nativeEvent.stopPropagation()
          finish(null)
        }
      }}
      className="h-8 bg-card shadow-ring"
    />
  )
}

function ThreadListRow({ thread, active, editing, onSelect, onStartRename, onRename, onTogglePin, onShare, onDelete }: ThreadListRowProps) {
  const renaming = React.useRef(false)
  if (editing) {
    return (
      <SidebarMenuItem>
        <RenameField title={thread.title} onDone={onRename} />
      </SidebarMenuItem>
    )
  }
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={active} aria-current={active ? "page" : undefined} onClick={onSelect} onDoubleClick={onStartRename}>
        <span>{thread.title}</span>
      </SidebarMenuButton>
      <DropdownMenu onOpenChange={(open) => open && (renaming.current = false)}>
        <DropdownMenuTrigger render={<SidebarMenuAction showOnHover aria-label={`Options for ${thread.title}`} />}>
          <EllipsisIcon aria-hidden />
        </DropdownMenuTrigger>
        {/* Skips focus return after Rename so the field keeps focus once the menu closes. */}
        <DropdownMenuContent align="start" className="min-w-40" finalFocus={() => !renaming.current}>
          <DropdownMenuItem
            onClick={() => {
              renaming.current = true
              onStartRename()
            }}
          >
            <PencilIcon aria-hidden />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onTogglePin}>
            {thread.pinned ? <PinOffIcon aria-hidden /> : <PinIcon aria-hidden />}
            {thread.pinned ? "Unpin" : "Pin"}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onShare}>
            <Share2Icon aria-hidden />
            Share
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2Icon aria-hidden />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

export { ThreadListRow }
export type { ThreadListRowProps }
