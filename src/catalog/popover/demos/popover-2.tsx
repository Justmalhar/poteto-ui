import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

const sides = ["top", "right", "bottom", "left"] as const

export default function PopoverSides() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {sides.map((side) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant="secondary" className="capitalize" />}>{side}</PopoverTrigger>
          <PopoverContent side={side} className="w-56">
            Opens on the {side}, 6px from the trigger, and flips when there is no room.
          </PopoverContent>
        </Popover>
      ))}
    </div>
  )
}
