"use client"

import { KnowledgeBase } from "@/components/dashboard/knowledge-base"

export default function KnowledgeBasePhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <KnowledgeBase defaultRange="24h" defaultQuery="Where can data be stored?" />
      </div>
    </div>
  )
}
