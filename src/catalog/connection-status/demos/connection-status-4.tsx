"use client"

import { ConnectionStatus, type ConnectionState } from "@/components/ai/connection-status"

const CHATS: { title: string; state: ConnectionState }[] = [
  { title: "Lease review, Harbour Street", state: { type: "offline" } },
  { title: "Supplier shortlist", state: { type: "catching-up", received: 18, missed: 42 } },
  { title: "Onboarding emails", state: { type: "degraded", provider: "Claude" } },
  { title: "Board deck, second draft", state: { type: "lost" } },
]

export default function ConnectionStatusHeader() {
  return (
    <div className="flex w-full max-w-[380px] flex-col gap-2">
      {CHATS.map((chat) => (
        <div key={chat.title} className="flex h-12 items-center justify-between gap-3 rounded-lg bg-card pr-2.5 pl-4">
          <span className="min-w-0 truncate text-label font-medium">{chat.title}</span>
          <ConnectionStatus variant="pill" state={chat.state} onRetry={() => {}} className="shrink-0" />
        </div>
      ))}
    </div>
  )
}
