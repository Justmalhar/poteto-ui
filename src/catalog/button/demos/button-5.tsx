import { CopyIcon, RefreshCwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ButtonMessageActions() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <p className="text-prose text-foreground">
        The context window holds 200K tokens. Compaction summarizes older turns once you pass 80 percent.
      </p>
      <div className="flex items-center gap-0.5 text-ink-3">
        <Button variant="ghost" size="icon-sm" aria-label="Copy"><CopyIcon /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Regenerate"><RefreshCwIcon /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Good response"><ThumbsUpIcon /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Bad response"><ThumbsDownIcon /></Button>
      </div>
    </div>
  )
}
