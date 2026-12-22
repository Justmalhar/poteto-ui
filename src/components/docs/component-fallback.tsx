"use client"

import { usePathname } from "next/navigation"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { useNavEntry } from "./search"

// Shown when a click beats the prefetch. All component pages share one prerendered shell, so the name of
// the page is only known in the browser: the nav data fills it in and the title is there at once.
export function ComponentFallback() {
  return (
    <Suspense fallback={<Outline />}>
      <NamedOutline />
    </Suspense>
  )
}

function NamedOutline() {
  return <Outline {...useNavEntry(usePathname().split("/").pop() ?? "")} />
}

function Outline({ section, title }: { section?: string; title?: string }) {
  return (
    <div aria-busy="true" className="flex min-h-svh gap-12 pt-8">
      <div className="flex min-w-0 flex-1 flex-col gap-14">
        <div className="flex flex-col gap-3">
          {section ? <p className="text-ui text-muted-foreground">{section}</p> : <Skeleton className="h-[17px] w-24" />}
          {title ? <h1 className="font-display text-[38px]/[44px] font-semibold tracking-[-0.04em]">{title}</h1> : <Skeleton className="h-11 w-64" />}
          <div className="flex max-w-2xl flex-col gap-2 py-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </div>
        <div className="-mt-4 rounded-xl bg-card p-2 pt-14 shadow-ring">
          <div className="min-h-[340px] rounded-lg bg-stage" />
        </div>
      </div>
      <div className="hidden w-[200px] shrink-0 xl:block" />
    </div>
  )
}
