"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { BenchmarkSection } from "@/components/sections/benchmark-section"
import { BentoSection } from "@/components/sections/bento-section"
import { CtaSection } from "@/components/sections/cta-section"
import { FaqSection } from "@/components/sections/faq-section"
import { FeatureGrid } from "@/components/sections/feature-grid"
import { HeroSection } from "@/components/sections/hero-section"
import { HowItWorksSection } from "@/components/sections/how-it-works-section"
import { IntegrationDiagram } from "@/components/sections/integration-diagram"
import { LogoCloud } from "@/components/sections/logo-cloud"
import { PricingSection } from "@/components/sections/pricing-section"
import { QuickstartSection } from "@/components/sections/quickstart-section"
import { SiteFooter } from "@/components/sections/site-footer"
import { SiteHeader } from "@/components/sections/site-header"
import { StatsSection } from "@/components/sections/stats-section"
import { Testimonials } from "@/components/sections/testimonials"
import { MARLOW, type LandingContent } from "@/components/templates/landing-page-data"

const SECTIONS = {
  hero: HeroSection,
  logos: LogoCloud,
  "how-it-works": HowItWorksSection,
  bento: BentoSection,
  features: FeatureGrid,
  quickstart: QuickstartSection,
  benchmark: BenchmarkSection,
  integrations: IntegrationDiagram,
  stats: StatsSection,
  testimonials: Testimonials,
  pricing: PricingSection,
  faq: FaqSection,
  cta: CtaSection,
}

/** Names a section and takes that section's own props. */
type LandingSection = { [K in keyof typeof SECTIONS]: { section: K } & React.ComponentProps<(typeof SECTIONS)[K]> }[keyof typeof SECTIONS]

type LandingPageProps = Omit<React.ComponentProps<"div">, "content" | "children"> & {
  content?: LandingContent
}

function LandingPage({ content = MARLOW, className, ...props }: LandingPageProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const { brand, header, sections, footer } = content
  return (
    <div ref={root} data-slot="landing-page" className={cn("relative h-full min-h-0 w-full overflow-hidden bg-background", className)} {...props}>
      <div className="h-full overflow-y-auto motion-safe:scroll-smooth">
        <SiteHeader brand={brand} menuContainer={root} skipTo={`#${id}`} {...header} />
        <div id={id} tabIndex={-1} className="outline-none">
          {sections.map(({ section, ...rest }, index) => {
            const Section = SECTIONS[section] as React.ElementType
            return <Section key={`${section}-${index}`} {...rest} />
          })}
        </div>
        <SiteFooter brand={brand} {...footer} />
      </div>
    </div>
  )
}

export { LandingPage, MARLOW }
export type { LandingPageProps, LandingContent, LandingSection }
