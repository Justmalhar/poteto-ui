"use client"

import { ImageCompare } from "@/components/ui/image-compare"
import { CABIN } from "@/catalog/image-compare/cabin"

export default function ImageCompareEdit() {
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-4">
      <p className="ms-auto max-w-[85%] rounded-lg bg-wash px-4 py-2.5 text-prose">Make it dusk, and turn the lights on in the cabin.</p>
      <ImageCompare
        ratio={16 / 10}
        defaultPosition={42}
        before={{ src: CABIN.day, label: "Original", alt: "A cabin by a lake on a clear day" }}
        after={{ src: CABIN.dusk, label: "Edited", alt: "The same cabin at dusk with its windows lit" }}
      />
    </div>
  )
}
