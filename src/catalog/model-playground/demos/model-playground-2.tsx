"use client"

import { ModelPlayground } from "@/components/templates/model-playground"

export default function ModelPlaygroundCompare() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ModelPlayground defaultPresetId="brainstorm" defaultCompare={["poteto-large", "poteto-fast", "poteto-mini"]} />
    </div>
  )
}
