import { GlobeIcon } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

export default function ToggleDefault() {
  return (
    <div className="rounded-lg bg-card p-5">
      <Toggle defaultPressed>
        <GlobeIcon data-icon="inline-start" /> Web search
      </Toggle>
    </div>
  )
}
