import { ArrowUp, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function MotionPress() {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col items-center gap-5">
        <p className="text-center text-caption text-balance text-muted-foreground">Press and hold. Everything shrinks to 0.96 over 160ms.</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button>
            <ArrowUp />
            Send
          </Button>
          <button type="button" className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-full bg-wash px-3 text-ui font-medium transition-[scale,background-color] duration-[160ms] ease-out-soft hover:bg-wash-firm motion-safe:active:scale-[0.96] motion-reduce:transition-none">
            <Sparkles className="size-4 text-ink-3" strokeWidth={2} />
            Explain like I am new
          </button>
        </div>
        <button type="button" className="focus-ring flex w-full flex-col items-start gap-1 rounded-sm bg-wash-faint p-4 text-left transition-[scale,background-color] duration-[160ms] ease-out-soft hover:bg-wash motion-safe:active:scale-[0.96] motion-reduce:transition-none">
          <span className="text-label font-medium">Draft a release note</span>
          <span className="text-ui text-muted-foreground">From the last 12 merged pull requests</span>
        </button>
      </CardContent>
    </Card>
  )
}
