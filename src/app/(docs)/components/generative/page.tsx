import { TierIndex, tierMetadata } from "@/components/docs/tier-index"

export const metadata = tierMetadata("generative")

export default function Page() {
  return <TierIndex tier="generative" />
}
