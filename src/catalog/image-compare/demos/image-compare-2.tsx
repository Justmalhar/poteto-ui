"use client"

import { ImageCompare } from "@/components/ui/image-compare"
import { CABIN } from "@/catalog/image-compare/cabin"

export default function ImageCompareFlip() {
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-3">
      <ImageCompare
        mode="flip"
        ratio={16 / 10}
        before={{ src: CABIN.day, label: "Original", alt: "A cabin by an empty lake" }}
        after={{ src: CABIN.canoe, label: "Canoe added", alt: "The same lake with a red canoe" }}
      />
      <p className="px-1 text-ui text-pretty text-muted-foreground">A small change is easier to spot when the pictures swap in place. Hold to look, or press once to keep it.</p>
    </div>
  )
}
