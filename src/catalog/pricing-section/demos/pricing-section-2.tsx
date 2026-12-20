import { ENTERPRISE, PricingSection } from "@/components/sections/pricing-section"
import { PLANS } from "@/components/sections/pricing-section-data"

export default function PricingSectionEnterprise() {
  return (
    <PricingSection
      surface="stage"
      eyebrow="Plans for work"
      title="Bring Poteto to your whole company."
      description="Two plans for individuals and teams, and a custom agreement when you need your own region and terms."
      plans={PLANS.slice(1)}
      enterprise={ENTERPRISE}
      defaultBilling="monthly"
    />
  )
}
