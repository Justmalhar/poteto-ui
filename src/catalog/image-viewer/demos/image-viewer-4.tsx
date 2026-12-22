"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ImageViewer, ImageViewerTrigger } from "@/components/ui/image-viewer"
import { TINS } from "@/catalog/image-viewer/pictures"

export default function ImageViewerPanel() {
  const panel = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)
  return (
    <div ref={panel} className="relative isolate flex h-[520px] w-full max-w-[340px] flex-col gap-3 overflow-hidden rounded-xl bg-card p-4 shadow-ring">
      <div className="flex items-center justify-between gap-2">
        <p className="text-title font-medium">Files in this thread</p>
        <Button size="sm" variant="secondary" onClick={() => { setIndex(0); setOpen(true) }}>View all</Button>
      </div>
      <ImageViewer images={TINS} container={panel} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex}>
        <ul className="flex flex-col gap-1">
          {TINS.map((image, at) => (
            <li key={image.title} className="flex items-center gap-3 py-1">
              <ImageViewerTrigger index={at} className="size-16 shrink-0 rounded-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.src} alt="" className="size-full object-cover" />
              </ImageViewerTrigger>
              <span className="min-w-0">
                <span className="block truncate text-label font-medium">{image.title}</span>
                <span className="block truncate text-caption text-muted-foreground">{image.download}</span>
              </span>
            </li>
          ))}
        </ul>
      </ImageViewer>
    </div>
  )
}
