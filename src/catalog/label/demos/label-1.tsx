import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LabelDefault() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-lg bg-card p-5">
      <Label htmlFor="label-1-name">Workspace name</Label>
      <Input id="label-1-name" defaultValue="Research team" />
    </div>
  )
}
