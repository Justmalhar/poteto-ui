"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { ImageCompare } from "@/components/ui/image-compare"
import { CABIN } from "@/catalog/image-compare/cabin"

export default function ImageCompareVertical() {
  const [position, setPosition] = React.useState(50)
  return (
    <div className="flex w-full max-w-[420px] flex-col gap-3">
      <ImageCompare
        orientation="vertical"
        ratio={5 / 4}
        position={position}
        onPositionChange={setPosition}
        before={{ src: CABIN.winter, label: "Winter", alt: "The cabin in snow" }}
        after={{ src: CABIN.day, label: "Summer", alt: "The cabin in summer" }}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-ui text-muted-foreground tabular-nums">Winter fills {Math.round(position)}%</p>
        <Button size="sm" variant="secondary" onClick={() => setPosition(50)}>Center</Button>
      </div>
    </div>
  )
}
