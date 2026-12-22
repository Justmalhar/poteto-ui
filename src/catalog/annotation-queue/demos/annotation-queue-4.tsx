"use client"

import { Button } from "@/components/ui/button"
import { AnnotationQueue } from "@/components/dashboard/annotation-queue"
import { ANSWERS, RUBRIC } from "../sample"

export default function AnnotationQueueDone() {
  return (
    <div className="w-full max-w-[820px]">
      <AnnotationQueue
        title="Grade October answers"
        items={ANSWERS}
        criteria={RUBRIC}
        gradedBefore={36}
        defaultGrades={[
          { id: "a1", scores: { right: 5, useful: 4, tone: 4 } },
          { id: "a2", scores: { right: 2, useful: 3, tone: 4 }, flagged: true },
          { id: "a3", scores: { right: 5, useful: 5, tone: 5 } },
          { id: "a4", scores: { right: 5, useful: 5, tone: 4 } },
        ]}
        onResolve={() => {}}
        doneAction={<Button size="sm">Add 40 to the eval set</Button>}
      />
    </div>
  )
}
