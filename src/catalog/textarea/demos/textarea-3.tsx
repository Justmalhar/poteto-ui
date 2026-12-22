import { Textarea } from "@/components/ui/textarea"

export default function TextareaStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-card p-5">
      <Textarea disabled defaultValue="Custom instructions are managed by your workspace admin." aria-label="Custom instructions" />
      <div className="flex flex-col gap-1.5">
        <Textarea aria-invalid defaultValue="Summarize every message in this thread, including attachments, tool output and images, in full detail." aria-label="Summary request" aria-describedby="textarea-3-error" />
        <p id="textarea-3-error" className="text-caption text-destructive-ink">Keep it under 80 characters.</p>
      </div>
    </div>
  )
}
