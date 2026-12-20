"use client"

import { ImageStudio } from "@/components/templates/image-studio"

export default function ImageStudioPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <ImageStudio defaultStyle="watercolor" defaultAspect="3:4" />
      </div>
    </div>
  )
}
