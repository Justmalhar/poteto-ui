import { Separator } from "@/components/ui/separator"

export default function SeparatorVertical() {
  return (
    <div className="flex h-4 items-center gap-2.5 text-caption text-muted-foreground">
      <span>Opus 5.5</span>
      <Separator orientation="vertical" />
      <span>Thought for 12s</span>
      <Separator orientation="vertical" />
      <span className="tabular-nums">1,284 tokens</span>
    </div>
  )
}
