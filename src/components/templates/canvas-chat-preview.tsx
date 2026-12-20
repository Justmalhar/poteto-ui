"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { PricingPreview } from "@/components/templates/canvas-chat-data"

/** Renders the artifact from its data with Poteto parts, so nothing the assistant wrote is ever executed. */
function CanvasChatPreview({ preview }: { preview: PricingPreview }) {
  return (
    <div className="flex min-h-full items-center justify-center bg-stage p-6">
      <div className="w-full max-w-xs animate-in rounded-lg bg-card p-5 fade-in zoom-in-95 duration-[260ms] ease-pop motion-reduce:zoom-in-100">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-title font-medium text-foreground">{preview.plan}</h3>
          {preview.badge && <Badge variant="wash">{preview.badge}</Badge>}
        </div>
        <p className="mt-1 text-ui text-muted-foreground">{preview.blurb}</p>
        <p className="mt-4 text-figure text-foreground">{preview.price}</p>
        <p className="text-caption text-muted-foreground">{preview.period}</p>
        <ul className="mt-4 flex flex-col gap-2">
          {preview.features.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-ui text-foreground">
              <CheckIcon aria-hidden className="size-4 text-ok" />
              {feature}
            </li>
          ))}
        </ul>
        <Button className="mt-5 w-full">{preview.cta}</Button>
      </div>
    </div>
  )
}

export { CanvasChatPreview }
