import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function SwitchDefault() {
  return (
    <div className="rounded-lg bg-card p-5">
      <Label>
        <Switch defaultChecked />
        Stream responses
      </Label>
    </div>
  )
}
