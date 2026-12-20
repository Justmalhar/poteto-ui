"use client"

import { ResearchChat } from "@/components/templates/research-chat"

export default function ResearchChatPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <ResearchChat
          greeting="Ask the papers"
          defaultMode="academic"
          suggestions={["Is intermittent fasting better than calorie counting?", "Does time restricted eating help with blood sugar?"]}
        />
      </div>
    </div>
  )
}
