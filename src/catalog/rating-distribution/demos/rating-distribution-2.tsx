import { RatingDistribution } from "@/components/dashboard/rating-distribution"

export default function RatingDistributionThumbs() {
  return (
    <div className="w-full max-w-[380px]">
      <RatingDistribution rows={[{ label: "This week", counts: [412, 3127] }]} scale="thumbs" title="Thumbs this week" />
    </div>
  )
}
