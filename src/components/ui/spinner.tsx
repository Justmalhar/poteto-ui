import { cn } from "@/lib/utils"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2.5}
      strokeLinecap="round"
      className={cn("size-4 shrink-0 animate-spin text-foreground motion-reduce:animate-[spin_1.6s_linear_infinite]", className)}
      {...props}
    >
      {/* The track is the arc color at low opacity, so it reads on a card, a wash or an ink pill alike. */}
      <circle cx="12" cy="12" r="9" stroke="currentColor" className="opacity-15" />
      {/* 270 degrees of a 2πr = 56.55 circumference */}
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeDasharray="42.41 56.55" />
    </svg>
  )
}

export { Spinner }
