import { TierIndex, tierMetadata } from "@/components/docs/tier-index"

export const metadata = tierMetadata("ai")

export default function Page() {
  return <TierIndex tier="ai" />
}
