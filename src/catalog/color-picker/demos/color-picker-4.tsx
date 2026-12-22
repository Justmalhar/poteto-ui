"use client"

import * as React from "react"
import { ColorPicker } from "@/components/ui/color-picker"

const SHADES = [
  { value: "#ffffff", label: "White" },
  { value: "#85847e", label: "Stone" },
  { value: "#000000", label: "Black" },
  { value: "#ff7a1a80", label: "Ember, half clear" },
]

export default function ColorPickerCompact() {
  const [color, setColor] = React.useState("#ff7a1a80")
  return (
    <div className="flex w-full max-w-[272px] flex-col gap-3 rounded-xl bg-card p-4 shadow-ring">
      <p className="text-label font-medium">Highlight</p>
      <ColorPicker alpha value={color} onValueChange={setColor} swatches={SHADES} />
      <p className="text-label font-normal text-pretty">The renewal closes on <mark className="rounded-dot text-foreground" style={{ background: color }}>14 January</mark>, two weeks early.</p>
    </div>
  )
}
