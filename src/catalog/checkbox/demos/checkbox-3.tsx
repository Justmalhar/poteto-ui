import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export default function CheckboxStates() {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-5">
      <Label>
        <Checkbox disabled />
        Memory across chats
      </Label>
      <Label>
        <Checkbox disabled defaultChecked />
        Safety filters
      </Label>
      <div className="flex flex-col gap-1.5">
        <Label>
          <Checkbox aria-invalid />
          I agree to the usage policy
        </Label>
        <p className="pl-[26px] text-caption text-destructive-ink">Accept the policy to continue.</p>
      </div>
    </div>
  )
}
