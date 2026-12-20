import { Suspense } from "react"
import { DocsSidebar } from "@/components/docs/sidebar"
import { DocsTopbar } from "@/components/docs/topbar"
import { SearchProvider } from "@/components/docs/search"
import { navGroups } from "@/components/docs/nav"

export default function DocsLayout({ children }: LayoutProps<"/">) {
  const groups = navGroups().map((group) => ({
    tier: group.tier,
    title: group.title,
    items: group.items.map((item) => ({ name: item.name, title: item.title, description: item.description, release: item.release, category: item.category })),
  }))
  return (
    <SearchProvider groups={groups}>
      <div className="flex min-h-svh bg-background">
        <Suspense fallback={<div className="hidden w-[288px] shrink-0 lg:block" />}>
          <DocsSidebar groups={groups} />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<div className="h-16" />}>
            <DocsTopbar groups={groups} />
          </Suspense>
          <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 pb-24 md:px-8">{children}</main>
        </div>
      </div>
    </SearchProvider>
  )
}
