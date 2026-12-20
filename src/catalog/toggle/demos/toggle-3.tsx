import { MicIcon } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

export default function ToggleDisabled() {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-card p-5">
      <Toggle disabled>
        <MicIcon data-icon="inline-start" /> Dictate
      </Toggle>
      <Toggle disabled defaultPressed variant="outline">
        Deep research
      </Toggle>
    </div>
  )
}
