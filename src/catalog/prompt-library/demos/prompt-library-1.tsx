"use client"

import { PromptLibrary } from "@/components/templates/prompt-library"

export default function PromptLibraryDefault() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <PromptLibrary />
    </div>
  )
}
