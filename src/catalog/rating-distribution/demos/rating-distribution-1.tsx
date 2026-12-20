import { RatingDistribution } from "@/components/dashboard/rating-distribution"

const rows = [
  { label: "Chat", counts: [38, 41, 96, 288, 742] },
  { label: "Search", counts: [52, 60, 118, 214, 301] },
  { label: "Agents", counts: [61, 44, 72, 131, 226] },
]

export default function RatingDistributionStars() {
  return (
    <div className="w-full max-w-[560px]">
      <RatingDistribution rows={rows} title="Answer ratings" />
    </div>
  )
}
