"use client"

import * as React from "react"
import { DiffReview, type ReviewFile, type ReviewStatus } from "@/components/ai/diff-review"

const AREAS = ["account", "audit", "billing", "comments", "exports", "files", "invites", "labels", "members", "notes", "profile", "projects", "reports", "search", "sessions", "settings", "teams", "webhooks"]

// One rename across 18 files, two places in each.
const FILES: ReviewFile[] = AREAS.map((area, index) => ({
  path: `src/server/${area}/${area}.service.ts`,
  hunks: [
    {
      id: `${area}-import`,
      oldStart: 2,
      lines: [
        { type: "context", text: "import { db } from \"@/server/db\"" },
        { type: "removed", text: "import { getUser } from \"@/server/users\"" },
        { type: "added", text: "import { findUser } from \"@/server/users\"" },
      ],
    },
    {
      id: `${area}-call`,
      oldStart: 14 + index * 3,
      lines: [
        { type: "context", text: `export async function load${area[0].toUpperCase()}${area.slice(1)}(userId: string) {` },
        { type: "removed", text: "  const user = await getUser(userId)" },
        { type: "added", text: "  const user = await findUser(userId)" },
        { type: "added", text: "  if (!user) return null" },
      ],
    },
  ],
}))

export default function DiffReviewLong() {
  const [status, setStatus] = React.useState<ReviewStatus>("reviewing")
  return (
    <div className="flex h-[560px] w-full max-w-[720px] flex-col">
      <DiffReview
        title="Rename getUser to findUser, and handle a missing user"
        files={FILES}
        status={status}
        onApply={() => {
          setStatus("applying")
          setTimeout(() => setStatus("applied"), 1200)
        }}
        onUndo={() => setStatus("reviewing")}
      />
    </div>
  )
}
