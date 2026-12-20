import { RatingDistribution } from "@/components/dashboard/rating-distribution"

const rows = [
  { label: "large", counts: [12, 18, 51, 160, 512] },
  { label: "medium", counts: [31, 37, 104, 255, 433] },
  { label: "small", counts: [58, 66, 131, 198, 254] },
]

export default function RatingDistributionMono() {
  return (
    <div className="w-full max-w-[560px]">
      <RatingDistribution rows={rows} title="Ratings by model" showTotal={false} mono />
    </div>
  )
}
