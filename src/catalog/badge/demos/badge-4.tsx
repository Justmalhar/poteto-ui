import { Badge } from "@/components/ui/badge"

const rows = [
  { label: "Inbox", count: 12, variant: "ink" as const },
  { label: "Drafts", count: 3, variant: "wash" as const },
  { label: "Shared with me", count: 0, variant: "wash" as const },
]

export default function BadgeCounts() {
  return (
    <ul className="flex w-56 flex-col gap-0.5 rounded-lg bg-card p-1.5 shadow-ring">
      {rows.map((row) => (
        <li key={row.label} className="flex h-9 items-center justify-between rounded-sm px-2.5 text-ui font-medium">
          {row.label}
          {row.count > 0 && <Badge variant={row.variant} className="tabular-nums">{row.count}</Badge>}
        </li>
      ))}
    </ul>
  )
}
