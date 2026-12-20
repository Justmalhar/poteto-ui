import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

const sides = ["top", "right", "bottom", "left"] as const

export default function HoverCardSides() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {sides.map((side) => (
        <HoverCard key={side}>
          <HoverCardTrigger
            delay={200}
            className="flex h-8 items-center rounded-full bg-wash px-3 text-ui font-medium capitalize hover:bg-wash-firm"
          >
            {side}
          </HoverCardTrigger>
          <HoverCardContent side={side} className="w-52">
            Hovering for 200ms opens this card on the {side}.
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  )
}
