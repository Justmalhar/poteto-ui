"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { OTPInput, OTPInputContext } from "input-otp"

function InputOTP({
  className,
  containerClassName,
  defaultValue,
  value,
  onChange,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  // input-otp spreads defaultValue onto its always-controlled <input>, so own the uncontrolled state here.
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue == null ? "" : String(defaultValue))
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn("cn-input-otp group/input-otp flex max-w-full min-w-0 items-center gap-2 has-disabled:opacity-50", containerClassName)}
      spellCheck={false}
      className={cn("disabled:cursor-not-allowed", className)}
      value={value ?? uncontrolled}
      onChange={(next) => {
        if (value === undefined) setUncontrolled(next)
        onChange?.(next)
      }}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex min-w-0 items-center gap-1.5", className)} {...props} />
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      aria-hidden
      data-active={isActive}
      data-filled={char != null || undefined}
      className={cn(
        "relative flex aspect-square w-11 min-w-0 shrink items-center justify-center rounded-sm bg-transparent text-heading text-foreground tabular-nums shadow-ring outline-none transition-[background-color,box-shadow] duration-[160ms] ease-out-soft data-filled:bg-wash-faint data-[active=true]:z-10 data-[active=true]:bg-transparent data-[active=true]:shadow-[0_0_0_1px_var(--ring)] aria-invalid:text-destructive-ink aria-invalid:shadow-[0_0_0_1px_var(--destructive)] group-has-[[data-slot=input-otp][aria-invalid=true]]/input-otp:shadow-[0_0_0_1px_var(--destructive)] forced-colors:outline-1 forced-colors:data-[active=true]:outline-2 motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      {char != null && (
        <span
          key={char}
          className="transition-[scale,opacity] duration-[260ms] ease-pop motion-safe:starting:scale-50 motion-safe:starting:opacity-0 motion-reduce:transition-none"
        >
          {char}
        </span>
      )}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-5 w-0.5 animate-blink rounded-dot bg-foreground motion-reduce:animate-none" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" className="flex items-center" aria-hidden {...props}>
      <span className="h-0.5 w-2.5 rounded-dot bg-rule" />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
