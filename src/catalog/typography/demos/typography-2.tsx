import { Card, CardContent } from "@/components/ui/card"

export default function TypographyPairing() {
  return (
    <Card className="w-full max-w-xl">
      <CardContent className="@container flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-caption text-muted-foreground">Plus Jakarta Sans, 600</span>
          <p className="font-display text-figure font-semibold tracking-[-0.012em] @lg:text-display">What are we building?</p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-mono text-caption text-muted-foreground">Inter, 400 and 500</span>
          <p className="text-title font-medium">Migration plan</p>
          <p className="text-prose font-normal text-pretty">
            Move the sessions table first, then backfill message history in batches of 5,000 so the write path never
            blocks. I can draft the script if you want.
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-mono text-caption text-muted-foreground">Geist Mono</span>
          <code className="w-fit rounded-xs bg-wash px-1.5 py-0.5 font-mono text-ui">claude-opus-5-5</code>
          <code className="font-mono text-ui text-ink-64">await db.sessions.migrate({"{ batch: 5000 }"})</code>
        </div>
      </CardContent>
    </Card>
  )
}
