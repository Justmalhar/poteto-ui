"use client"

import { ModelPlayground } from "@/components/templates/model-playground"

export default function ModelPlaygroundPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <ModelPlayground defaultPresetId="extract" />
      </div>
    </div>
  )
}
