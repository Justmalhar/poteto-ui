import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function RadioGroupHorizontal() {
  return (
    <div className="rounded-lg bg-card p-5">
      <RadioGroup defaultValue="system" aria-label="Theme" className="flex flex-wrap gap-5">
        <Label><RadioGroupItem value="light" /> Light</Label>
        <Label><RadioGroupItem value="dark" /> Dark</Label>
        <Label><RadioGroupItem value="system" /> System</Label>
      </RadioGroup>
    </div>
  )
}
