"use client"

import { CanvasChat } from "@/components/templates/canvas-chat"

export default function CanvasChatPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <CanvasChat greeting="Make something" suggestions={["Build a pricing card in React", "Draft a launch post"]} />
      </div>
    </div>
  )
}
