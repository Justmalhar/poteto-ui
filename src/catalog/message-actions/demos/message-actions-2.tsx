"use client"

import { MessageActions } from "@/components/ai/message-actions"

export default function MessageActionsStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-card p-5">
      <div className="flex flex-col gap-1">
        <span className="text-caption font-medium text-muted-foreground">No feedback yet</span>
        <MessageActions className="-ml-1.5" reveal="always" content="Ship it on Thursday after the freeze lifts." onRegenerate={() => {}} />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption font-medium text-muted-foreground">Liked</span>
        <MessageActions className="-ml-1.5" reveal="always" content="Ship it on Thursday after the freeze lifts." defaultFeedback="like" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-caption font-medium text-muted-foreground">Disliked</span>
        <MessageActions className="-ml-1.5" reveal="always" content="Ship it on Thursday after the freeze lifts." defaultFeedback="dislike" />
      </div>
    </div>
  )
}
