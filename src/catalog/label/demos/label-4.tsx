import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LabelRequiredHint() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 rounded-lg bg-card p-5">
      <div className="flex items-center justify-between">
        <Label htmlFor="label-4-name">Display name</Label>
        <span className="text-caption text-muted-foreground">Required</span>
      </div>
      <Input id="label-4-name" required placeholder="What should the assistant call you?" />
    </div>
  )
}
