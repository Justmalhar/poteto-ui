"use client"

import * as React from "react"
import { ArchiveIcon, FolderInputIcon, MailOpenIcon, Trash2Icon, UserPlusIcon } from "lucide-react"
import { Toolbar, ToolbarButton, ToolbarGroup } from "@/components/ui/toolbar"

export default function ToolbarBulk() {
  const [last, setLast] = React.useState("3 conversations selected")
  const act = (text: string) => () => setLast(text)
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-2">
      <Toolbar aria-label="Selected conversations" className="w-full">
        <ToolbarGroup aria-label="Triage">
          <ToolbarButton label="Assign" icon={<UserPlusIcon aria-hidden />} showLabel priority={3} onClick={act("3 assigned to Priya")} />
          <ToolbarButton label="Archive" icon={<ArchiveIcon aria-hidden />} showLabel priority={2} onClick={act("3 archived")} />
          <ToolbarButton label="Mark as read" icon={<MailOpenIcon aria-hidden />} showLabel onClick={act("3 marked as read")} />
          <ToolbarButton label="Move" icon={<FolderInputIcon aria-hidden />} showLabel onClick={act("3 moved to Billing")} />
        </ToolbarGroup>
        <ToolbarGroup aria-label="Remove">
          <ToolbarButton label="Delete" icon={<Trash2Icon aria-hidden />} showLabel disabled disabledReason="Only an admin can delete" />
        </ToolbarGroup>
      </Toolbar>
      <p role="status" className="px-3 text-ui text-muted-foreground">{last}</p>
    </div>
  )
}
