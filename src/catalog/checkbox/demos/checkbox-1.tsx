import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export default function CheckboxDefault() {
  return (
    <div className="rounded-lg bg-card p-5">
      <Label>
        <Checkbox />
        Search the web before answering
      </Label>
    </div>
  )
}
