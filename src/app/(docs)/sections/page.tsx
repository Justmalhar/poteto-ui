import { TierIndex, tierMetadata } from "@/components/docs/tier-index"

export const metadata = tierMetadata("section")

export default function Page() {
  return <TierIndex tier="section" />
}
