"use client"

import * as React from "react"
import { ImageOffIcon } from "lucide-react"
import { ImageViewer, ImageViewerTrigger, type ViewerImage } from "@/components/ui/image-viewer"
import { Spinner } from "@/components/ui/spinner"
import { TINS } from "@/catalog/image-viewer/pictures"

const [READY, UPLOADING, BROKEN] = TINS

// The second has only its thumbnail so far. The third has an address that no longer works.
const IMAGES: ViewerImage[] = [READY, { ...UPLOADING, src: undefined, caption: undefined }, { ...BROKEN, src: "data:image/png;base64,expired", caption: undefined }]
const STATES = [
  { thumbnail: READY.src, label: "Ready", icon: null },
  { thumbnail: UPLOADING.src, label: "Making full size", icon: <Spinner aria-hidden className="size-3.5" /> },
  { thumbnail: BROKEN.src, label: "Link expired", icon: <ImageOffIcon aria-hidden className="size-3.5 text-ink-3" /> },
]

export default function ImageViewerStates() {
  return (
    <ImageViewer images={IMAGES}>
      <ul className="grid w-full max-w-[520px] grid-cols-3 gap-2">
        {STATES.map(({ thumbnail, label, icon }, index) => (
          <li key={label} className="flex min-w-0 flex-col gap-1.5">
            <ImageViewerTrigger index={index} className="w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumbnail} alt="" className="aspect-square w-full object-cover" />
            </ImageViewerTrigger>
            <span className="flex items-center gap-1.5 px-1 text-caption">
              {icon}
              <span className="truncate">{label}</span>
            </span>
          </li>
        ))}
      </ul>
    </ImageViewer>
  )
}
