import { sidebarGroups } from "@/components/docs/nav"
import { GITHUB, SiteHeader } from "@/components/docs/site-header"

export { GITHUB }

// The landing page shares the docs top bar: the same mega menu, search, theme flip and mobile sheet.
export function LandingNav() {
  return <SiteHeader groups={sidebarGroups()} variant="landing" />
}
