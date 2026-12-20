import { WrenchIcon } from "lucide-react"
import { PolicyToggleCard } from "@/components/dashboard/policy-toggle-card"

const levels = [
  { value: "low", label: "100 a run", description: "Long research runs", share: 0.001 },
  { value: "medium", label: "25 a run", description: "Most agents", share: 0.004 },
  { value: "high", label: "10 a run", description: "Short, cheap runs", share: 0.013 },
]

export default function PolicyToggleCardOff() {
  return (
    <div className="w-full max-w-[340px]">
      <PolicyToggleCard
        title="Tool limits"
        description="Caps how many tool calls one agent run can make."
        icon={WrenchIcon}
        verb="Stops"
        levels={levels}
        defaultEnabled={false}
        changed
      />
    </div>
  )
}
