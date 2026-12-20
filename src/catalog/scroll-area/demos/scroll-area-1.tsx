"use client"

import { ScrollArea } from "@/components/ui/scroll-area"

const chats = [
  "Quarterly pricing analysis", "Rewrite onboarding email", "Debug flaky checkout test", "Trip plan for Kyoto",
  "Compare vector databases", "Summarise board deck", "SQL for churn cohort", "Name ideas for the app",
  "Explain transformers simply", "Draft PR description", "Weekly meal plan", "Interview questions for PM",
  "Refactor auth middleware", "Translate menu to Portuguese",
]

export default function ScrollAreaDefault() {
  return (
    <ScrollArea className="h-72 w-full max-w-60 rounded-lg bg-card shadow-ring">
      <div className="flex flex-col gap-px p-1.5">
        <p className="px-2.5 pt-1.5 pb-1 text-caption text-muted-foreground">Recent</p>
        {chats.map((chat) => (
          <div key={chat} className="flex h-8 shrink-0 items-center truncate rounded-sm px-2.5 text-ui hover:bg-wash">
            {chat}
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
