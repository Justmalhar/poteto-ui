import { Suspense } from "react"
import { PrefetchOnIntent } from "@/components/docs/prefetch-on-intent"
import { codeColorCss } from "@/components/docs/code-colors"
import { DocsSidebar } from "@/components/docs/sidebar"
import { SiteHeader } from "@/components/docs/site-header"
import { SearchProvider } from "@/components/docs/search"
import { SkipLink } from "@/components/docs/skip-link"
import { sidebarGroups } from "@/components/docs/nav"

export default function DocsLayout({ children }: LayoutProps<"/">) {
  const groups = sidebarGroups()
  return (
    <SearchProvider groups={groups}>
      <style href="code-colors" precedence="default">{codeColorCss}</style>
      <PrefetchOnIntent />
      <SkipLink />
      <div className="flex min-h-svh bg-background">
        <Suspense fallback={<div className="hidden w-[272px] shrink-0 lg:block" />}>
          <DocsSidebar groups={groups} />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<div className="h-14" />}>
            <SiteHeader groups={groups} variant="docs" />
          </Suspense>
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1100px] flex-1 px-4 pb-24 outline-none md:px-8">{children}</main>
        </div>
      </div>
    </SearchProvider>
  )
}
