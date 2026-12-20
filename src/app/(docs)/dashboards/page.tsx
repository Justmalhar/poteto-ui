import { TierIndex, tierMetadata } from "@/components/docs/tier-index"

export const metadata = tierMetadata("dashboard")

export default function Page() {
  return <TierIndex tier="dashboard" />
}
