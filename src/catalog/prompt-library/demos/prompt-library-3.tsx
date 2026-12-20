"use client"

import { PromptLibrary } from "@/components/templates/prompt-library"

export default function PromptLibraryPhone() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <PromptLibrary />
      </div>
    </div>
  )
}
