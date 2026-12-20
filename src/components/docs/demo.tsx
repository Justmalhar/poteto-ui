"use client"

import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react"
import { demoLoaders } from "@/catalog/generated"

const cache = new Map<string, LazyExoticComponent<ComponentType>>()

function load(id: string) {
  let component = cache.get(id)
  if (!component) {
    const loader = demoLoaders[id]
    if (!loader) throw new Error(`Unknown demo ${id}`)
    component = lazy(loader)
    cache.set(id, component)
  }
  return component
}

export function Demo({ id }: { id: string }) {
  const Component = load(id)
  return (
    <Suspense fallback={<div className="h-10 w-40 animate-pulse rounded-full bg-track" />}>
      <Component />
    </Suspense>
  )
}
