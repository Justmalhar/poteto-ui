"use client"

import { ApiReference } from "@/components/templates/api-reference"

export default function ApiReferenceDeprecated() {
  return (
    <div className="mx-auto h-[760px] w-full max-w-[390px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ApiReference defaultEndpoint="complete" defaultReply={[]} />
    </div>
  )
}
