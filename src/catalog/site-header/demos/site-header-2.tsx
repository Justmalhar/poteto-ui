"use client"

import { SiteHeader } from "@/components/sections/site-header"

export default function SiteHeaderSignedIn() {
  return (
    <div className="w-full overflow-hidden rounded-xl bg-background">
      <SiteHeader
        sticky={false}
        skipTo={null}
        activeHref="#pricing"
        user={{ name: "Priya Raman", href: "#account" }}
        primaryAction={{ label: "Open app", href: "#app" }}
      />
    </div>
  )
}
