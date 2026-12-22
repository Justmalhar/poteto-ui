"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ImageViewer, ImageViewerTrigger } from "@/components/ui/image-viewer"
import { TINS } from "@/catalog/image-viewer/pictures"

export default function ImageViewerConcepts() {
  const [picked, setPicked] = React.useState(1)
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-4">
      <p className="ms-auto max-w-[85%] rounded-lg bg-wash px-4 py-2.5 text-prose">Four directions for the Halden tin. Keep the name large, and leave room for the lot number.</p>
      <p className="text-prose">Here are four. Open one and zoom in to check the small print under the label.</p>
      <ImageViewer
        images={TINS}
        actions={(image, index) => (
          <Button variant={picked === index ? "outline" : "default"} onClick={() => setPicked(index)} aria-pressed={picked === index} className="h-11">
            {picked === index && <CheckIcon aria-hidden data-icon="inline-start" />}
            {picked === index ? "Picked" : "Pick"}
          </Button>
        )}
      >
        <ul className="grid grid-cols-2 gap-2">
          {TINS.map((image, index) => (
            <li key={image.title} className="flex flex-col gap-1.5">
              <ImageViewerTrigger index={index} className="w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.src} alt="" className="aspect-[4/3] w-full object-cover" />
              </ImageViewerTrigger>
              <span className="flex items-center gap-1.5 px-1 text-ui font-medium">
                {image.title}
                {picked === index && <CheckIcon role="img" aria-label="Picked" className="size-3.5 text-ok" />}
              </span>
            </li>
          ))}
        </ul>
      </ImageViewer>
    </div>
  )
}
