"use client"

import { FlagIcon, LinkIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import type { SharedConversationData } from "@/components/templates/shared-conversation-data"

type SharedConversationHeaderProps = {
  conversation: SharedConversationData
  onCopyLink: () => void
  onReport: () => void
}

function SharedConversationHeader({ conversation, onCopyLink, onReport }: SharedConversationHeaderProps) {
  return (
    <header className="flex shrink-0 items-center gap-2 px-4 py-3 shadow-[inset_0_-1px_0_var(--border)] @2xl:gap-3 @2xl:px-6">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h1 className="truncate text-title font-medium text-foreground">{conversation.title}</h1>
        <div className="flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground">
          <Avatar size="xs">
            <AvatarFallback className="bg-signal/10 text-signal">{conversation.sharedBy.initials}</AvatarFallback>
          </Avatar>
          <span className="truncate">Shared by {conversation.sharedBy.name}</span>
          <span className="-ms-0.5 hidden shrink-0 @md:inline">on {conversation.date}</span>
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={onCopyLink} aria-label="Copy link" className="@md:has-data-[icon=inline-start]:pl-2.5">
        <LinkIcon aria-hidden data-icon="inline-start" />
        <span className="hidden @md:inline">Copy link</span>
      </Button>
      <Button variant="ghost" size="sm" onClick={onReport} aria-label="Report" className="text-ink-64 hover:text-foreground">
        <FlagIcon aria-hidden data-icon="inline-start" />
        <span className="hidden @md:inline">Report</span>
      </Button>
    </header>
  )
}

export { SharedConversationHeader }
