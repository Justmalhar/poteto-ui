const tiers = [
  { name: "Flat", utility: "bg-card", className: "bg-card" },
  { name: "Ring", utility: "shadow-ring", className: "bg-card shadow-ring" },
  { name: "Inset ring", utility: "shadow-ring-inset", className: "bg-card shadow-ring-inset" },
  { name: "Float", utility: "shadow-float", className: "bg-popover shadow-float" },
]

function Label({ name, utility }: { name: string; utility: string }) {
  return (
    <>
      <span className="text-label font-medium">{name}</span>
      <span className="font-mono text-caption whitespace-nowrap text-muted-foreground">{utility}</span>
    </>
  )
}

export default function ElevationTiers() {
  return (
    <div className="@container w-full max-w-3xl">
      <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2 @2xl:grid-cols-3">
        {tiers.map((tier) => (
          <div key={tier.name} className={`flex h-28 flex-col justify-end gap-0.5 rounded-lg p-4 ${tier.className}`}>
            <Label name={tier.name} utility={tier.utility} />
          </div>
        ))}
        <div className="relative h-28 overflow-hidden rounded-lg bg-card @sm:col-span-2">
          <div className="absolute top-1/2 left-1/2 size-40 -translate-x-1/2 -translate-y-1/2 animate-[spin_9s_linear_infinite] motion-reduce:animate-none">
            <span className="absolute top-0 left-2 size-14 rounded-full" style={{ background: "var(--chart-1)" }} />
            <span className="absolute right-0 bottom-4 size-12 rounded-full" style={{ background: "var(--chart-2)" }} />
            <span className="absolute right-8 top-6 size-9 rounded-full" style={{ background: "var(--chart-4)" }} />
          </div>
          <div className="glass absolute inset-y-2 left-2 flex w-40 flex-col justify-end gap-0.5 rounded-md p-3 shadow-ring">
            <Label name="Glass" utility="glass" />
          </div>
        </div>
      </div>
    </div>
  )
}
