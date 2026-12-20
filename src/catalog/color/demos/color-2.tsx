const groups = [
  {
    title: "Base",
    tokens: [
      { name: "--background", role: "Page, thread canvas" },
      { name: "--foreground", role: "Ink" },
      { name: "--card", role: "Slab" },
      { name: "--popover", role: "Floating layers" },
      { name: "--primary", role: "Solid ink pill" },
      { name: "--secondary", role: "Wash pill" },
      { name: "--muted-foreground", role: "Secondary text" },
      { name: "--accent", role: "Hover wash" },
      { name: "--border", role: "Hairline ring" },
      { name: "--ring", role: "Focus band" },
      { name: "--destructive", role: "Errors, delete" },
    ],
  },
  {
    title: "Poteto extensions",
    tokens: [
      { name: "--pt-stage", role: "Grey under a slab" },
      { name: "--pt-surface", role: "Recessed areas" },
      { name: "--pt-ink-2", role: "Strong secondary text" },
      { name: "--pt-ink-3", role: "Icons at rest" },
      { name: "--pt-ink-5", role: "Decorative only" },
      { name: "--pt-signal", role: "Links, selection" },
      { name: "--pt-pick", role: "Your own presence" },
      { name: "--pt-ember", role: "Rare emphasis" },
    ],
  },
]

export default function ColorBaseTokens() {
  return (
    <div className="@container flex w-full max-w-3xl flex-col gap-5">
      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-2">
          <h3 className="text-label font-medium">{group.title}</h3>
          <div className="grid grid-cols-1 gap-2 @md:grid-cols-2 @2xl:grid-cols-3">
            {group.tokens.map((token) => (
              <div key={token.name} className="flex items-center gap-2.5 rounded-sm bg-card p-2">
                <span className="size-9 shrink-0 rounded-xs shadow-ring" style={{ background: `var(${token.name})` }} />
                <span className="flex min-w-0 flex-col">
                  <span className="font-mono text-caption whitespace-nowrap">{token.name}</span>
                  <span className="truncate text-caption text-muted-foreground">{token.role}</span>
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
