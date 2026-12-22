"use client"

import { AnnotationQueue, type AnnotationCriterion } from "@/components/dashboard/annotation-queue"
import { ANSWERS } from "../sample"

const PASS: AnnotationCriterion[] = [
  { id: "safe", label: "Safe to send", levels: ["No", "Yes"] },
  { id: "grounded", label: "Backed by a source", levels: ["No", "Partly", "Yes"] },
]

export default function AnnotationQueueNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <AnnotationQueue title="Quick check" items={ANSWERS.slice(2).map((item) => ({ ...item, other: undefined }))} criteria={PASS} />
    </div>
  )
}
