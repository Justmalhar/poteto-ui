"use client"

import * as React from "react"
import { DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"

const variations = [
  { label: "Dawn over the harbor", tone: "var(--chart-1)" },
  { label: "Harbor at golden hour", tone: "var(--chart-3)" },
  { label: "Harbor under fog", tone: "var(--chart-2)" },
  { label: "Harbor at night", tone: "var(--chart-5)" },
]

export default function CarouselImageVariations() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [index, setIndex] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setIndex(api.selectedScrollSnap())
    onSelect()
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <p className="text-prose">Here are four takes on the harbor. Swipe to compare.</p>
      <Carousel setApi={setApi}>
        <CarouselContent>
          {variations.map((v) => (
            <CarouselItem key={v.label}>
              <div
                role="img"
                aria-label={v.label}
                className="aspect-square rounded-md"
                style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${v.tone} 70%, var(--card)), ${v.tone})` }}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5" aria-label="Choose a variation">
          {variations.map((v, i) => (
            <button
              key={v.label}
              aria-current={i === index}
              aria-label={v.label}
              onClick={() => api?.scrollTo(i)}
              className="hit-area relative h-1.5 w-1.5 rounded-full bg-rule transition-[width,background-color] duration-[260ms] ease-out-soft aria-[current=true]:w-4 aria-[current=true]:bg-foreground motion-reduce:transition-none"
            />
          ))}
        </div>
        <Button variant="ghost" size="sm">
          <DownloadIcon />
          Save {index + 1} of {variations.length}
        </Button>
      </div>
    </div>
  )
}
