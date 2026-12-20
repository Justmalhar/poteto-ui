import { PricingTable } from "@/components/sections/pricing-table"
import { API_GROUPS, API_PLANS } from "@/components/sections/pricing-table-data"

export default function PricingTableApi() {
  return (
    <PricingTable
      surface="stage"
      eyebrow="API tiers"
      title="Limits that grow with your traffic."
      description="Token prices are the same on every tier. What changes is how much you can send and the support behind it."
      plans={API_PLANS}
      groups={API_GROUPS}
    />
  )
}
