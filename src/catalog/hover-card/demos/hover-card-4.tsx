import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

const stats = [
  { label: "Context", value: "1M tokens" },
  { label: "Speed", value: "Fast" },
  { label: "Cutoff", value: "June 2026" },
]

export default function HoverCardModelInfo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <p className="text-prose">The migration is safe to run during business hours. Back up the users table first.</p>
      <div className="flex items-center gap-1 text-caption text-muted-foreground">
        Answered by
        <HoverCard>
          <HoverCardTrigger className="cursor-default font-medium text-foreground underline decoration-rule decoration-dotted underline-offset-4">
            Sonnet 5.5
          </HoverCardTrigger>
          <HoverCardContent align="start">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-label font-medium">Sonnet 5.5</span>
                <span className="text-ui text-muted-foreground">Balanced speed and depth for everyday work.</span>
              </div>
              <dl className="grid grid-cols-3 gap-2">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col gap-0.5 rounded-sm bg-wash px-2.5 py-2">
                    <dt className="text-meta text-muted-foreground">{s.label}</dt>
                    <dd className="truncate text-caption font-medium">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>
    </div>
  )
}
