import { SearchProvider } from "@/components/docs/search"
import { navGroups } from "@/components/docs/nav"
import { PrefetchOnIntent } from "@/components/docs/prefetch-on-intent"
import { LandingFooter } from "@/components/landing/landing-footer"
import { LandingNav } from "@/components/landing/landing-nav"
import { LandingMotion } from "@/components/landing/motion"
import "./landing.css"

export default function LandingLayout({ children }: LayoutProps<"/">) {
  const groups = navGroups().map((group) => ({
    tier: group.tier,
    title: group.title,
    items: group.items.map((item) => ({ name: item.name, title: item.title, description: item.description, release: item.release, category: item.category })),
  }))
  return (
    <SearchProvider groups={groups}>
      <PrefetchOnIntent />
      <LandingMotion>
        <div className="flex min-h-svh flex-col bg-background">
          <LandingNav />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
          <LandingFooter />
        </div>
      </LandingMotion>
    </SearchProvider>
  )
}
