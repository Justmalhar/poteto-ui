"use client"

import { KnowledgeBase } from "@/components/dashboard/knowledge-base"

export default function KnowledgeBaseDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <KnowledgeBase />
    </div>
  )
}
