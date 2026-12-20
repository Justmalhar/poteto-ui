"use client"

import { TableAnswer } from "@/components/generative/table-answer"

export default function TableAnswerLoading() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">Running the query against last week&apos;s signups now.</p>
      <TableAnswer state="loading" />
    </div>
  )
}
