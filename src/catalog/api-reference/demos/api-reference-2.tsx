"use client"

import { ApiReference } from "@/components/templates/api-reference"
import type { ApiReply } from "@/components/templates/api-reference-data"

const REFUSED: ApiReply[] = [
  { type: "status", status: 401, at: 140 },
  { type: "error", code: "invalid_key", message: "This key does not exist.", requestId: "req_9xK41c", at: 140 },
]

export default function ApiReferenceBadKey() {
  return (
    <div className="mx-auto h-[760px] w-full max-w-[860px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ApiReference defaultApiKey="rs-live-81c0d2" defaultReply={REFUSED} />
    </div>
  )
}
