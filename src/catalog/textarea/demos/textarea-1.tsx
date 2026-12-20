import { Textarea } from "@/components/ui/textarea"

export default function TextareaDefault() {
  return (
    <div className="w-full max-w-sm rounded-lg bg-card p-5">
      <Textarea placeholder="What should the assistant have done instead?" aria-label="Feedback" />
    </div>
  )
}
