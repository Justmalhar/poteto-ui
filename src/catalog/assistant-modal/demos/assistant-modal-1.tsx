"use client"

import { AssistantModal } from "@/components/templates/assistant-modal"

export default function AssistantModalDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AssistantModal />
    </div>
  )
}
