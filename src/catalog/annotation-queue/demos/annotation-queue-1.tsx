"use client"

import { AnnotationQueue } from "@/components/dashboard/annotation-queue"
import { ANSWERS, RUBRIC } from "../sample"

export default function AnnotationQueueGrading() {
  return (
    <div className="w-full max-w-[820px]">
      <AnnotationQueue title="Grade October answers" items={ANSWERS} criteria={RUBRIC} gradedBefore={36} defaultDraft={{ scores: { right: 5, useful: 4 }, note: "Clear about the refund. Could say which card." }} onResolve={() => {}} />
    </div>
  )
}
