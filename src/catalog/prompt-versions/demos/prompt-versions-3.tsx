"use client"

import { PromptVersions } from "@/components/templates/prompt-versions"

export default function PromptVersionsPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <PromptVersions defaultPromptId="refund-reply" defaultTab="test" />
      </div>
    </div>
  )
}
