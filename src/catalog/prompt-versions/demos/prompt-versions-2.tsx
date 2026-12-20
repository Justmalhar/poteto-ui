"use client"

import { PromptVersions } from "@/components/templates/prompt-versions"

export default function PromptVersionsRegression() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <PromptVersions defaultVersionId="st6" defaultTab="evals" />
    </div>
  )
}
