import { sidebarGroups } from "@/components/docs/nav"
import { SiteHeader } from "@/components/docs/site-header"

// The landing page shares the docs top bar: the same mega menu, search, theme flip and mobile sheet.
export function LandingNav() {
  return <SiteHeader groups={sidebarGroups()} variant="landing" />
}
