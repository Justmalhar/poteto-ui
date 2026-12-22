import { cn } from "@/lib/utils"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      className={cn("size-4 shrink-0 animate-spin text-foreground motion-reduce:animate-none", className)}
      {...props}
    >
      {/* The track is the arc color at low opacity, so it reads on a card, a wash or an ink pill alike. */}
      <circle cx="12" cy="12" r="9" stroke="currentColor" className="opacity-[0.08]" />
      <circle cx="12" cy="12" r="9" stroke="currentColor" pathLength={100} strokeDasharray="75 100" />
    </svg>
  )
}

export { Spinner }
