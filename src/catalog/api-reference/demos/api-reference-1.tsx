"use client"

import { ApiReference } from "@/components/templates/api-reference"
import { TEST_KEY } from "@/components/templates/api-reference-data"

export default function ApiReferenceStream() {
  return (
    <div className="h-[760px] w-full overflow-hidden rounded-lg bg-background shadow-ring">
      <ApiReference defaultApiKey={TEST_KEY} />
    </div>
  )
}
