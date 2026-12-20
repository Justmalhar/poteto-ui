import { Textarea } from "@/components/ui/textarea"

export default function TextareaAutoGrow() {
  return (
    <div className="w-full max-w-md rounded-lg bg-card p-5">
      <Textarea
        aria-label="System prompt"
        defaultValue={"You are a careful code reviewer.\nPoint out bugs before style.\nQuote the line you mean.\nKeep each comment under three sentences."}
      />
    </div>
  )
}
