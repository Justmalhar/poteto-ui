import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "animate-shimmer rounded-sm bg-track bg-[linear-gradient(100deg,transparent_35%,color-mix(in_srgb,var(--foreground)_4%,transparent)_50%,transparent_65%)] bg-size-[300%_100%] motion-reduce:animate-none motion-reduce:bg-none",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
