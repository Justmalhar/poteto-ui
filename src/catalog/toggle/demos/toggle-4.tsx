import { BrainIcon, GlobeIcon, PaintbrushIcon } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

export default function ToggleComposerTools() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-card p-3 shadow-ring">
      <p className="px-2 pt-1 text-title text-muted-foreground">Compare these two pricing pages</p>
      <div className="flex flex-wrap items-center gap-1">
        <Toggle size="sm" defaultPressed>
          <BrainIcon data-icon="inline-start" /> Think
        </Toggle>
        <Toggle size="sm">
          <GlobeIcon data-icon="inline-start" /> Search
        </Toggle>
        <Toggle size="sm">
          <PaintbrushIcon data-icon="inline-start" /> Canvas
        </Toggle>
      </div>
    </div>
  )
}
