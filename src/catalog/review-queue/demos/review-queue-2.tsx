import { ReviewQueue } from "@/components/dashboard/review-queue"
import { REVIEW_ITEMS } from "@/components/dashboard/review-queue-data"

export default function ReviewQueueNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <ReviewQueue items={REVIEW_ITEMS.slice(2)} title="Before lunch" />
    </div>
  )
}
