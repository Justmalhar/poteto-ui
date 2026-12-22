"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ColorPicker } from "@/components/ui/color-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export default function ColorPickerPopover() {
  const [color, setColor] = React.useState("#e86f3ccc")
  return (
    <Popover>
      <div className="flex w-full max-w-[420px] items-center justify-between gap-3 rounded-lg bg-card p-4 shadow-ring">
        <div className="min-w-0">
          <p className="text-label font-medium">Mask color</p>
          <p className="text-ui text-muted-foreground">Painted over the part to redraw</p>
        </div>
        <PopoverTrigger render={<Button variant="secondary" className="font-mono text-ui" />}>
          <span aria-hidden className="size-4 rounded-full shadow-ring-inset" style={{ background: color }} />
          {color}
          <ChevronDownIcon aria-hidden data-icon="inline-end" />
        </PopoverTrigger>
      </div>
      <PopoverContent align="end" className="w-[296px]">
        <ColorPicker alpha value={color} onValueChange={setColor} />
      </PopoverContent>
    </Popover>
  )
}
