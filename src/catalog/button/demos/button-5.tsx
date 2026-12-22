import { CopyIcon, RefreshCwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ButtonMessageActions() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <p className="text-prose text-foreground">
        The context window holds 200K tokens. Compaction summarizes older turns once you pass 80 percent.
      </p>
      <div className="flex items-center -ms-1.5 gap-0.5">
        <Button variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label="Copy"><CopyIcon /></Button>
        <Button variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label="Regenerate"><RefreshCwIcon /></Button>
        <Button variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label="Good response"><ThumbsUpIcon /></Button>
        <Button variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label="Bad response"><ThumbsDownIcon /></Button>
      </div>
    </div>
  )
}
