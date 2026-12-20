import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function RadioGroupDefault() {
  return (
    <div className="rounded-lg bg-card p-5">
      <RadioGroup defaultValue="balanced" aria-label="Response length">
        <Label><RadioGroupItem value="concise" /> Concise</Label>
        <Label><RadioGroupItem value="balanced" /> Balanced</Label>
        <Label><RadioGroupItem value="detailed" /> Detailed</Label>
      </RadioGroup>
    </div>
  )
}
