"use client"

import { ImageViewer, ImageViewerTrigger } from "@/components/ui/image-viewer"
import { LONG_PAGE, PANORAMA } from "@/catalog/image-viewer/pictures"

const IMAGES = [LONG_PAGE, PANORAMA]

export default function ImageViewerLong() {
  return (
    <ImageViewer images={IMAGES}>
      <div className="flex w-full max-w-[520px] items-end gap-3">
        <figure className="flex w-28 shrink-0 flex-col gap-1.5">
          <ImageViewerTrigger index={0} className="shadow-ring">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LONG_PAGE.src} alt="" className="aspect-[3/4] w-full object-cover object-top" />
          </ImageViewerTrigger>
          <figcaption className="truncate px-1 text-caption text-muted-foreground">Full page</figcaption>
        </figure>
        <figure className="flex min-w-0 flex-1 flex-col gap-1.5">
          <ImageViewerTrigger index={1} className="w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PANORAMA.src} alt="" className="h-[149px] w-full object-cover object-left" />
          </ImageViewerTrigger>
          <figcaption className="truncate px-1 text-caption text-muted-foreground">Panorama</figcaption>
        </figure>
      </div>
    </ImageViewer>
  )
}
