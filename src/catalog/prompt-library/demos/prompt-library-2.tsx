"use client"

import { PromptLibrary } from "@/components/templates/prompt-library"

export default function PromptLibraryFilled() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <PromptLibrary
        defaultPromptId="refund-reply"
        defaultValues={{ "refund-reply": { customer_name: "Jordan", days_since_purchase: "41", plan: "Pro yearly" } }}
      />
    </div>
  )
}
