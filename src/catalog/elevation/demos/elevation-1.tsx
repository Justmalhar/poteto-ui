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
      <span className="font-mono text-caption text-muted-foreground">{utility}</span>
    </>
  )
}

export default function ElevationTiers() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {tiers.map((tier) => (
        <div key={tier.name} className={`flex aspect-square flex-col justify-end gap-0.5 rounded-lg p-4 ${tier.className}`}>
          <Label name={tier.name} utility={tier.utility} />
        </div>
      ))}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-card">
        <div className="absolute inset-0 animate-[spin_9s_linear_infinite] motion-reduce:animate-none">
          <span className="absolute left-2 top-2 size-16 rounded-full" style={{ background: "var(--chart-1)" }} />
          <span className="absolute bottom-3 right-2 size-14 rounded-full" style={{ background: "var(--chart-2)" }} />
          <span className="absolute right-6 top-6 size-10 rounded-full" style={{ background: "var(--chart-4)" }} />
        </div>
        <div className="glass absolute inset-x-2 bottom-2 flex flex-col gap-0.5 rounded-md p-3 shadow-ring">
          <Label name="Glass" utility="glass" />
        </div>
      </div>
    </div>
  )
}
