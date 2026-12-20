"use client"

import { ImageStudio } from "@/components/templates/image-studio"

export default function ImageStudioDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ImageStudio />
    </div>
  )
}
