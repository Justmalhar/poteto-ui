import { ReviewQueue } from "@/components/dashboard/review-queue"
import { REVIEW_ITEMS } from "@/components/dashboard/review-queue-data"

export default function ReviewQueueDemo() {
  return (
    <div className="w-full max-w-[560px]">
      <ReviewQueue items={REVIEW_ITEMS} />
    </div>
  )
}
