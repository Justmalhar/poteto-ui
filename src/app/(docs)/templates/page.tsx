import { TierIndex, tierMetadata } from "@/components/docs/tier-index"

export const metadata = tierMetadata("template")

export default function Page() {
  return <TierIndex tier="template" />
}
