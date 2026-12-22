"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { Thread } from "@/components/ai/thread"
import { ChatTurns } from "@/components/templates/chat-turns"
import { ThreadList } from "@/components/templates/thread-list"
import { THREADS, type ThreadSummary } from "@/components/templates/thread-list-data"
import { useScriptedChat } from "@/components/templates/use-scripted-chat"

export default function ThreadListDefault() {
  const [active, setActive] = React.useState<ThreadSummary | undefined>(THREADS[0])
  const chat = useScriptedChat({ model: "Poteto Large" })
  const loadFirst = React.useEffectEvent(() => chat.load(THREADS[0].prompt ?? THREADS[0].title))
  React.useEffect(() => {
    loadFirst()
  }, [])

  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="@container flex h-full min-h-0 w-full">
        <ThreadList
          onSelectThread={(thread) => {
            setActive(thread)
            chat.load(thread.prompt ?? thread.title)
          }}
          onNewChat={() => {
            setActive(undefined)
            chat.reset()
          }}
        />
        <div className="hidden min-w-0 flex-1 flex-col @lg:flex">
          <div className="flex h-14 shrink-0 items-center px-5">
            <h2 className="truncate text-label font-medium">{active?.title ?? "New conversation"}</h2>
          </div>
          <Thread
            streaming={chat.busy}
            className="min-h-0 flex-1"
            footer={<Composer key={active?.id} status={chat.busy ? "streaming" : "idle"} onSubmit={chat.send} onStop={chat.stop} />}
          >
            <ChatTurns turns={chat.turns} thinking={chat.thinking} onResume={chat.resume} onRegenerate={chat.regenerate} onSelectVersion={chat.selectVersion} />
          </Thread>
        </div>
      </div>
    </div>
  )
}
