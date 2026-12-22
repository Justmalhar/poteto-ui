import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full min-w-0 rounded-sm bg-transparent px-3 py-2 text-title text-foreground shadow-ring outline-none transition-[background-color,box-shadow] duration-[160ms] ease-out-soft placeholder:text-muted-foreground hover:bg-wash-faint focus-visible:bg-transparent focus-visible:shadow-[0_0_0_1px_var(--ring)] forced-colors:outline-1 forced-colors:focus-visible:outline-2 aria-invalid:focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:shadow-[0_0_0_1px_var(--destructive)] md:text-label motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
