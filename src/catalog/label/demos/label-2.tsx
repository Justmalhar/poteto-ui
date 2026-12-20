import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export default function LabelWithCheckbox() {
  return (
    <div className="rounded-lg bg-card p-5">
      <Label>
        <Checkbox defaultChecked />
        Include file attachments in context
      </Label>
    </div>
  )
}
