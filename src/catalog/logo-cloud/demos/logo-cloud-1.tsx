import { LogoCloud } from "@/components/sections/logo-cloud"
import { WORDMARKS } from "@/components/sections/logo-cloud-wordmark"

export default function LogoCloudRow() {
  return <LogoCloud items={WORDMARKS.slice(0, 8)} />
}
