"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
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
  const reduce = useReducedMotion() ?? false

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
      <Carousel aria-label="Harbor image variations" setApi={setApi}>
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
      <div className="flex flex-wrap items-center justify-between gap-y-2">
        <div className="-ms-1 flex items-center pointer-coarse:-ms-3.5" role="group" aria-label="Choose a variation">
          {variations.map((v, i) => (
            <button
              key={v.label}
              type="button"
              aria-current={i === index}
              aria-label={v.label}
              onClick={() => api?.scrollTo(i, reduce)}
              className="grid size-6 place-items-center rounded-full outline-none before:h-1.5 before:w-1.5 before:rounded-full before:bg-rule before:transition-[width,background-color] before:duration-[260ms] before:ease-out-soft aria-[current=true]:before:w-4 aria-[current=true]:before:bg-foreground focus-visible:shadow-focus motion-reduce:before:transition-none pointer-coarse:size-11"
            />
          ))}
        </div>
        <Button variant="ghost" size="sm" className="-me-3">
          <DownloadIcon />
          Save {index + 1} of {variations.length}
        </Button>
      </div>
    </div>
  )
}
