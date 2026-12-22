"use client"

import { AnnotationQueue } from "@/components/dashboard/annotation-queue"
import { ANSWERS, RUBRIC } from "../sample"

export default function AnnotationQueueDisagree() {
  return (
    <div className="w-full max-w-[820px]">
      <AnnotationQueue
        title="Second pass"
        items={[ANSWERS[1], ANSWERS[3]]}
        criteria={RUBRIC}
        gradedBefore={12}
        defaultGrades={[{ id: "a2", scores: { right: 5, useful: 5, tone: 4 } }]}
        onResolve={() => {}}
      />
    </div>
  )
}
