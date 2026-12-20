import { Badge } from "@/components/ui/badge"

export default function BadgeStatus() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="ok">Completed</Badge>
      <Badge variant="warn">Rate limited</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  )
}
