import { PricingTable } from "@/components/sections/pricing-table"

export default function PricingTableNarrow() {
  return (
    <PricingTable
      className="mx-auto max-w-[400px]"
      title="Compare on a phone."
      description="Swipe sideways through the plans. Feature names stay pinned on the left."
    />
  )
}
