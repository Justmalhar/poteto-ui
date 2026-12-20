import { BoldIcon } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

export default function ToggleVariantsSizes() {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-5">
      {(["default", "outline"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-2">
          <Toggle variant={variant} size="sm" aria-label="Bold"><BoldIcon /></Toggle>
          <Toggle variant={variant} defaultPressed aria-label="Bold"><BoldIcon /></Toggle>
          <Toggle variant={variant} size="lg">Markdown</Toggle>
        </div>
      ))}
    </div>
  )
}
