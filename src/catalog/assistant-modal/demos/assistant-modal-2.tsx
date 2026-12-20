"use client"

import { AssistantModal } from "@/components/templates/assistant-modal"

export default function AssistantModalOpen() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AssistantModal defaultOpen />
    </div>
  )
}
