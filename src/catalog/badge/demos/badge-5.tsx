import { Badge } from "@/components/ui/badge"

export default function BadgeMessageHeader() {
  return (
    <div className="flex w-full max-w-md flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-ui font-medium">Opus 5.5</span>
        <Badge variant="wash">New</Badge>
        <Badge variant="ok">Completed</Badge>
        <span className="text-caption text-muted-foreground">2:41 PM</span>
      </div>
      <p className="text-prose text-foreground">
        I refactored the retry loop and the test suite passes. Two flaky tests now use a fake clock.
      </p>
    </div>
  )
}
