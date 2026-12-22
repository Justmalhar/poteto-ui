"use client"

import { lazy, Suspense } from "react"
import { demoLoaders } from "@/catalog/demo-loaders"

// lazy() defers the import until first render, so one entry per demo costs nothing up front.
const demos = Object.fromEntries(Object.entries(demoLoaders).map(([id, loader]) => [id, lazy(loader)]))

export function Demo({ id }: { id: string }) {
  const Component = demos[id]
  if (!Component) throw new Error(`Unknown demo ${id}`)
  return (
    <Suspense fallback={<div className="h-10 w-40 animate-pulse rounded-full bg-track" />}>
      <Component />
    </Suspense>
  )
}
