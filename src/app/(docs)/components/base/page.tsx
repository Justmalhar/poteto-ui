import { TierIndex, tierMetadata } from "@/components/docs/tier-index"

export const metadata = tierMetadata("base")

export default function Page() {
  return <TierIndex tier="base" />
}
