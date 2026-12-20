"use client"

import { CanvasChat } from "@/components/templates/canvas-chat"

export default function CanvasChatDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <CanvasChat />
    </div>
  )
}
