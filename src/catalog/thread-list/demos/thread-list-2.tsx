"use client"

import { MessageSquareIcon } from "lucide-react"
import { ThreadList } from "@/components/templates/thread-list"

export default function ThreadListRail() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="flex h-full min-h-0 w-full">
        <ThreadList defaultCollapsed />
        <main className="flex min-w-0 flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <MessageSquareIcon aria-hidden className="size-5 text-ink-3" />
          <p className="text-label font-medium text-foreground">More room for the conversation</p>
          <p className="text-ui text-muted-foreground">Expand the rail to bring the list back.</p>
        </main>
      </div>
    </div>
  )
}
