const radii = [
  { token: "rounded-dot", value: "2px", use: "Swatches, bars", className: "rounded-dot" },
  { token: "rounded-xs", value: "6px", use: "Inline code", className: "rounded-xs" },
  { token: "rounded-sm", value: "10px", use: "Inner tiles", className: "rounded-sm" },
  { token: "rounded-md", value: "14px", use: "Code blocks", className: "rounded-md" },
  { token: "rounded-lg", value: "20px", use: "Cards, bubbles", className: "rounded-lg" },
  { token: "rounded-xl", value: "28px", use: "Composer", className: "rounded-xl" },
  { token: "rounded-full", value: "999px", use: "Every pill", className: "rounded-full" },
]

export default function ElevationRadius() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
      {radii.map((radius) => (
        <div key={radius.token} className="flex flex-col gap-2">
          <div className={`aspect-square w-full bg-card ${radius.className}`} />
          <div className="flex flex-col">
            <span className="font-mono text-caption">{radius.token}</span>
            <span className="text-caption text-muted-foreground">
              {radius.value}, {radius.use}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
