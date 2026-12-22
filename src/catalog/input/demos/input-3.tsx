import { Input } from "@/components/ui/input"

export default function InputStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-card p-5">
      <Input disabled defaultValue="claude-opus-5-5" aria-label="Locked model" />
      <div className="flex flex-col gap-1.5">
        <Input aria-invalid defaultValue="sk-ant-12" aria-label="API key" aria-describedby="input-3-error" />
        <p id="input-3-error" className="text-caption text-destructive-ink">That key is too short to be valid.</p>
      </div>
    </div>
  )
}
