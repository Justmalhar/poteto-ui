import { StarIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span aria-hidden className={cn("relative inline-flex", className)}>
      <span className="flex text-rule">
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className="size-3.5 fill-current" strokeWidth={0} />
        ))}
      </span>
      <span className="absolute inset-0 flex overflow-hidden text-warn" style={{ width: `${(value / 5) * 100}%` }}>
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className="size-3.5 shrink-0 fill-current" strokeWidth={0} />
        ))}
      </span>
    </span>
  )
}

