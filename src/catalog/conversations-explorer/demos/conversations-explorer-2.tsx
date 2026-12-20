"use client"

import { ConversationsExplorer } from "@/components/dashboard/conversations-explorer"

export default function ConversationsExplorerReviewQueue() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ConversationsExplorer variant="inset" defaultFilter={{ query: "", facets: { status: ["open"] } }} />
    </div>
  )
}
