import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function SwitchStates() {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-5">
      <Label><Switch disabled /> Voice mode (coming soon)</Label>
      <Label><Switch disabled defaultChecked /> Workspace audit log</Label>
      <Label><Switch aria-invalid /> Connect Google Drive</Label>
    </div>
  )
}
