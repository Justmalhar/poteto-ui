"use client"

import * as React from "react"
import { SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ColorPicker, type ColorSwatch } from "@/components/ui/color-picker"

const BRAND: ColorSwatch[] = [
  { value: "#2f6b52", label: "Fern" },
  { value: "#3d5bd9", label: "Harbor" },
  { value: "#b23a3a", label: "Orchard" },
  { value: "#e9b23c", label: "Marigold" },
  { value: "#253058", label: "Ink blue" },
]

export default function ColorPickerTheme() {
  const [color, setColor] = React.useState("#3d5bd9")
  const [saved, setSaved] = React.useState(BRAND)
  return (
    <div className="@container w-full max-w-[640px]">
      <div className="grid gap-6 rounded-xl bg-card p-4 shadow-ring @lg:grid-cols-[288px_1fr]">
        <ColorPicker
          value={color}
          onValueChange={setColor}
          swatches={saved}
          onSave={(value) => setSaved((all) => [...all, { value, label: value }])}
          contrastWith={{ value: "#ffffff", label: "white" }}
          className="max-w-none"
        />
        <div className="flex flex-col justify-between gap-6 rounded-md bg-white p-4 text-black shadow-ring">
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 text-label font-medium" style={{ color }}>
              <SparklesIcon aria-hidden className="size-4" />
              Halden assistant
            </p>
            <p className="ms-auto rounded-lg px-3.5 py-2 text-label text-white" style={{ background: color }}>Which tea is best at night?</p>
            <p className="text-label font-normal text-pretty">Red orchard. It has no caffeine and steeps in four minutes. <span className="underline underline-offset-3" style={{ color }}>See the blend</span></p>
          </div>
          <Button className="self-start text-white hover:opacity-90" style={{ background: color }}>Order a tin</Button>
        </div>
      </div>
    </div>
  )
}
