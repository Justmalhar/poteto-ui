import { ScanEyeIcon } from "lucide-react"
import { PolicyToggleCard } from "@/components/dashboard/policy-toggle-card"

const levels = [
  { value: "low", label: "Low", description: "Card numbers only", share: 0.004 },
  { value: "medium", label: "Medium", description: "Cards, emails and phone numbers", share: 0.018 },
  { value: "high", label: "High", description: "Also street addresses", share: 0.031 },
]

export default function PolicyToggleCardPii() {
  return (
    <div className="w-full max-w-[460px]">
      <PolicyToggleCard
        title="PII redaction"
        description="Masks personal details in prompts before they reach the model."
        icon={ScanEyeIcon}
        verb="Redacts"
        levels={levels}
        requestsPerDay={76_000}
      />
    </div>
  )
}
