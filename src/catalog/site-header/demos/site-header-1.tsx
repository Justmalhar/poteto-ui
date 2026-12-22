"use client"

import * as React from "react"
import { FeatureGrid } from "@/components/sections/feature-grid"
import { HeroSection } from "@/components/sections/hero-section"
import { PricingSection } from "@/components/sections/pricing-section"
import { SiteHeader } from "@/components/sections/site-header"

export default function SiteHeaderPageDemo() {
  const page = React.useRef<HTMLDivElement>(null)
  return (
    <div ref={page} className="relative h-[680px] w-full overflow-hidden rounded-xl shadow-ring">
      <div className="h-full overflow-y-auto bg-background">
        <SiteHeader
          menuContainer={page}
          skipTo="#site-header-1-content"
          announcement={{ badge: "New", label: "Agents now ask before they send", href: "#agents" }}
        />
        <div id="site-header-1-content">
          <HeroSection announcement={null} />
          <FeatureGrid id="assistant" />
          <PricingSection id="pricing" />
        </div>
      </div>
    </div>
  )
}
