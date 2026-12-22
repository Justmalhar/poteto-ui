import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function RadioGroupStates() {
  return (
    <div className="flex flex-col gap-5 rounded-lg bg-card p-5">
      <RadioGroup defaultValue="pro" aria-label="Plan">
        <Label><RadioGroupItem value="free" /> Free</Label>
        <Label><RadioGroupItem value="pro" /> Pro</Label>
        <Label><RadioGroupItem value="team" disabled /> Team (ask your admin)</Label>
      </RadioGroup>
      <div className="flex flex-col gap-2">
        <RadioGroup aria-label="Export format" aria-invalid>
          <Label><RadioGroupItem value="md" aria-invalid /> Markdown</Label>
          <Label><RadioGroupItem value="json" aria-invalid /> JSON</Label>
        </RadioGroup>
        <p className="text-caption text-destructive-ink">Pick a format to export this chat.</p>
      </div>
    </div>
  )
}
