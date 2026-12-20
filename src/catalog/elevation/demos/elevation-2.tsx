import { ArrowUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export default function ElevationFocus() {
  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex h-8 items-center rounded-full bg-wash px-3 text-ui font-medium shadow-focus">Summarize</span>
          <span className="inline-flex h-9 flex-1 items-center rounded-full bg-card px-4 text-ui text-muted-foreground shadow-focus">
            Ask a follow up
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--pt-signal)]">
            <ArrowUp className="size-4" strokeWidth={2} />
          </span>
        </div>
        <p className="font-mono text-caption text-muted-foreground">0 0 0 2px var(--card), 0 0 0 4px var(--ring)</p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-caption text-muted-foreground">Tab through:</span>
          <button type="button" className="press inline-flex h-8 items-center rounded-full bg-wash px-3 text-ui font-medium outline-none focus-visible:shadow-focus">
            Summarize
          </button>
          <input
            aria-label="Follow up"
            placeholder="Ask a follow up"
            className="h-9 min-w-0 flex-1 rounded-full bg-card px-4 text-ui shadow-ring outline-none placeholder:text-muted-foreground focus-visible:shadow-focus"
          />
          <button
            type="button"
            aria-label="Send"
            className="press inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--pt-signal)]"
          >
            <ArrowUp className="size-4" strokeWidth={2} />
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
