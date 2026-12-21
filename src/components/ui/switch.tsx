"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "@/lib/utils"

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full p-0.5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)] before:transition-opacity before:duration-[160ms] data-checked:before:opacity-0 aria-invalid:before:opacity-0 outline-none transition-[background-color,box-shadow] duration-[220ms] ease-out-soft after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:inset-[50%_auto_auto_50%] pointer-coarse:after:size-11 pointer-coarse:after:-translate-1/2 focus-visible:shadow-focus group-has-[:focus-visible]/field-label:shadow-none data-[size=default]:h-6 data-[size=default]:w-10 data-[size=sm]:h-[18px] data-[size=sm]:w-8 data-unchecked:bg-track data-unchecked:hover:bg-wash-on data-checked:bg-primary aria-invalid:shadow-[0_0_0_1px_var(--destructive)] data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      {/* The thumb widens toward the track's center on press, so a checked thumb also shifts left by the extra width. */}
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block h-full rounded-full bg-card shadow-ring transition-[translate,width,background-color] duration-[260ms] ease-spring group-data-[size=default]/switch:w-5 group-data-[size=sm]/switch:w-3.5 motion-safe:group-active/switch:group-not-data-disabled/switch:group-data-[size=default]/switch:w-6 motion-safe:group-active/switch:group-not-data-disabled/switch:group-data-[size=sm]/switch:w-[18px] group-data-[size=default]/switch:data-checked:translate-x-4 group-data-[size=sm]/switch:data-checked:translate-x-3.5 motion-safe:group-active/switch:group-not-data-disabled/switch:group-data-[size=default]/switch:data-checked:translate-x-3 motion-safe:group-active/switch:group-not-data-disabled/switch:group-data-[size=sm]/switch:data-checked:translate-x-2.5 data-checked:bg-primary-foreground data-checked:shadow-none dark:data-unchecked:bg-ink-64 motion-reduce:duration-[1ms]"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
