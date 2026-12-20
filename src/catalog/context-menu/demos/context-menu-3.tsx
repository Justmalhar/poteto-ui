"use client"

import * as React from "react"
import { MessageSquareIcon } from "lucide-react"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

export default function ContextMenuChecks() {
  const [pinned, setPinned] = React.useState(true)
  const [muted, setMuted] = React.useState(false)
  const [folder, setFolder] = React.useState("work")

  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-9 w-full max-w-60 items-center gap-2 rounded-sm bg-wash px-2.5 text-ui font-medium">
        <MessageSquareIcon className="size-4 text-ink-3" />
        <span className="truncate">Quarterly report outline</span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
          Pinned
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={muted} onCheckedChange={setMuted}>
          Mute notifications
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>Move to</ContextMenuLabel>
          <ContextMenuRadioGroup value={folder} onValueChange={setFolder}>
            <ContextMenuRadioItem value="work">Work</ContextMenuRadioItem>
            <ContextMenuRadioItem value="research">Research</ContextMenuRadioItem>
            <ContextMenuRadioItem value="personal">Personal</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
