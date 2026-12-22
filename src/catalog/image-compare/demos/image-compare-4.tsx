"use client"

import * as React from "react"
import { RotateCwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ImageCompare } from "@/components/ui/image-compare"
import { CABIN } from "@/catalog/image-compare/cabin"

export default function ImageCompareForming() {
  const [second, setSecond] = React.useState<"making" | "ready">("making")
  React.useEffect(() => {
    if (second !== "making") return
    const timer = setTimeout(() => setSecond("ready"), 6000)
    return () => clearTimeout(timer)
  }, [second])

  return (
    <div className="@container w-full max-w-[720px]">
      <div className="grid gap-4 @lg:grid-cols-2">
        <figure className="flex flex-col gap-2.5">
          <ImageCompare
            before={{ src: CABIN.dusk, label: "Aurora 2", alt: "The cabin at dusk by Aurora 2" }}
            after={{ src: second === "ready" ? CABIN.winter : undefined, label: "Fern XL", alt: "The cabin in snow by Fern XL" }}
          />
          <figcaption className="flex min-h-7 items-center justify-between gap-2 px-1 text-ui text-muted-foreground">
            One model is faster
            {second === "ready" && <Button size="sm" variant="secondary" onClick={() => setSecond("making")}><RotateCwIcon aria-hidden data-icon="inline-start" />Again</Button>}
          </figcaption>
        </figure>
        <figure className="flex flex-col gap-2.5">
          <ImageCompare
            before={{ src: CABIN.day, label: "Original", alt: "The cabin by day" }}
            after={{ src: "data:image/png;base64,expired", label: "Upscaled 4x", alt: "The cabin, upscaled" }}
          />
          <figcaption className="flex min-h-7 items-center px-1 text-ui text-muted-foreground">One side has an expired link</figcaption>
        </figure>
      </div>
    </div>
  )
}
