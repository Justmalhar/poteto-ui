"use client"

import * as React from "react"
import { MessageSquareIcon } from "lucide-react"
import { ThreadList } from "@/components/templates/thread-list"
import { THREADS, type ThreadSummary } from "@/components/templates/thread-list-data"

export default function ThreadListDefault() {
  const [active, setActive] = React.useState<ThreadSummary | undefined>(THREADS[0])
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="@container flex h-full min-h-0 w-full">
        <ThreadList onSelectThread={setActive} onNewChat={() => setActive(undefined)} />
        <main className="hidden min-w-0 flex-1 flex-col items-center justify-center gap-2 px-6 text-center @lg:flex">
          <MessageSquareIcon aria-hidden className="size-5 text-ink-3" />
          <p className="text-label font-medium text-foreground">{active?.title ?? "New chat"}</p>
          <p className="text-ui text-muted-foreground">The conversation opens in this pane.</p>
        </main>
      </div>
    </div>
  )
}
