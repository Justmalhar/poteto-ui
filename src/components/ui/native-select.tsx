import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "lucide-react"

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default"
}

function NativeSelect({ className, size = "default", multiple, ...props }: NativeSelectProps) {
  return (
    <div
      className={cn("group/native-select relative w-fit max-w-full has-[select:disabled]:opacity-50", className)}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <select
        data-slot="native-select"
        data-size={size}
        multiple={multiple}
        className={cn("h-9 w-full min-w-0 cursor-pointer appearance-none rounded-sm dark:scheme-dark bg-transparent pe-9 ps-3 text-label text-foreground shadow-ring outline-none transition-[background-color,box-shadow] duration-[160ms] ease-out-soft hover:bg-wash-faint focus-visible:shadow-focus forced-colors:appearance-auto forced-colors:outline-1 forced-colors:focus-visible:outline-2 aria-invalid:focus-visible:shadow-focus disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:shadow-[0_0_0_1px_var(--destructive)] data-[size=sm]:h-7 data-[size=sm]:pe-8 data-[size=sm]:ps-2.5 data-[size=sm]:text-ui motion-reduce:transition-none", multiple && "h-auto min-h-9 appearance-auto p-2 data-[size=sm]:h-auto data-[size=sm]:p-2")}
        {...props}
      />
      {!multiple && <ChevronDownIcon
        aria-hidden="true"
        data-slot="native-select-icon"
        className="pointer-events-none absolute top-1/2 end-3 size-4 -translate-y-1/2 text-ink-3 select-none group-data-[size=sm]/native-select:end-2.5 group-data-[size=sm]/native-select:size-3.5 forced-colors:hidden"
      />}
    </div>
  )
}

function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" className={cn("bg-[Canvas] text-[CanvasText]", className)} {...props} />
}

function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" className={cn("bg-[Canvas] text-[CanvasText]", className)} {...props} />
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
