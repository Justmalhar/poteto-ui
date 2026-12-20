import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export default function LabelDisabled() {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-card p-5">
      <Checkbox id="label-3-train" disabled />
      <Label htmlFor="label-3-train">Use my chats to improve models</Label>
    </div>
  )
}
