import { LogoCloud } from "@/components/sections/logo-cloud"
import { WORDMARKS } from "@/components/sections/logo-cloud-wordmark"

export default function LogoCloudGrid() {
  return <LogoCloud variant="grid" title="Over 4,000 teams run their week on Poteto" items={WORDMARKS.slice(0, 8)} />
}
