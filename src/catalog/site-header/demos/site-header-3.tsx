"use client"

import * as React from "react"
import { CtaSection } from "@/components/sections/cta-section"
import { SiteHeader } from "@/components/sections/site-header"

export default function SiteHeaderPhone() {
  const page = React.useRef<HTMLDivElement>(null)
  return (
    <div ref={page} className="relative mx-auto h-[640px] w-full max-w-[390px] overflow-hidden rounded-xl shadow-ring">
      <div className="h-full overflow-y-auto bg-background">
        <SiteHeader menuContainer={page} skipTo={null} activeHref="#agents" announcement={{ label: "Read the October release notes", href: "#october" }} />
        <CtaSection title="Work gets done while you review it." secondaryAction={null} />
      </div>
    </div>
  )
}
