import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-sm bg-transparent px-3 text-title text-foreground shadow-ring outline-none transition-[background-color,box-shadow] duration-[160ms] ease-out-soft placeholder:text-muted-foreground hover:bg-wash-faint focus-visible:bg-transparent focus-visible:shadow-[0_0_0_1px_var(--ring)] forced-colors:outline-1 forced-colors:focus-visible:outline-2 aria-invalid:focus-visible:shadow-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:shadow-[0_0_0_1px_var(--destructive)] md:text-label motion-reduce:transition-none [&[type=file]]:py-1.5 file:me-2 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input }
