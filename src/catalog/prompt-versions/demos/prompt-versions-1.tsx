"use client"

import { PromptVersions } from "@/components/templates/prompt-versions"

export default function PromptVersionsDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <PromptVersions />
    </div>
  )
}
