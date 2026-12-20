import { TypingIndicator } from "@/components/ai/typing-indicator"

export default function TypingIndicatorBare() {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl bg-card p-5">
      <div className="flex items-center gap-2">
        <TypingIndicator bubble={false} />
        <span className="text-caption font-medium text-muted-foreground">Research agent is typing</span>
      </div>
      <div className="flex items-center gap-2">
        <TypingIndicator bubble={false} label="Two agents are typing" />
        <span className="text-caption font-medium text-muted-foreground">Planner and Reviewer are typing</span>
      </div>
    </div>
  )
}
