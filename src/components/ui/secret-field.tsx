"use client"

import * as React from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/ui/copy-button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

type SecretStatus = "idle" | "checking" | "valid" | "invalid" | "revoked" | "expiring"

const RESULT: Record<Exclude<SecretStatus, "idle">, { icon: Status; message: string }> = {
  checking: { icon: "running", message: "Checking the key" },
  valid: { icon: "done", message: "This key works" },
  invalid: { icon: "failed", message: "This key was not accepted" },
  revoked: { icon: "cancelled", message: "This key was revoked" },
  expiring: { icon: "warning", message: "This key expires soon" },
}

type SecretFieldProps = Omit<React.ComponentProps<"input">, "type"> & {
  /** The result of testing the key. */
  status?: SecretStatus
  /** The line under the field. Replaces the default text of the status. */
  message?: React.ReactNode
  /** Milliseconds before a shown key hides itself. 0 keeps it shown. */
  revealFor?: number
  defaultRevealed?: boolean
  copyable?: boolean
}

function SecretField({
  id: idProp,
  status = "idle",
  message,
  revealFor = 8000,
  defaultRevealed = false,
  copyable = false,
  disabled,
  className,
  onChange,
  "aria-describedby": describedBy,
  ...props
}: SecretFieldProps) {
  const generated = React.useId()
  const id = idProp ?? generated
  const group = React.useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = React.useState(defaultRevealed)
  const [typed, setTyped] = React.useState(0)
  const result = status === "idle" ? null : RESULT[status]
  const note = message ?? result?.message

  // Typing starts the wait again, so the key does not hide under someone correcting it.
  React.useEffect(() => {
    if (!revealed || !revealFor) return
    const timer = setTimeout(() => setRevealed(false), revealFor)
    return () => clearTimeout(timer)
  }, [revealed, revealFor, typed])

  return (
    <div data-slot="secret-field" data-status={status} className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <InputGroup ref={group} className="has-[input[aria-invalid=true]:focus-visible]:shadow-focus!">
        <InputGroupInput
          id={id}
          type={revealed ? "text" : "password"}
          disabled={disabled}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          // An API key is not a login, so password managers should leave it alone.
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          aria-invalid={status === "invalid" || status === "revoked" || undefined}
          aria-describedby={cn(describedBy, note && `${id}-note`) || undefined}
          onChange={(event) => {
            setTyped((n) => n + 1)
            onChange?.(event)
          }}
          {...props}
          className="text-ellipsis font-mono md:text-ui placeholder:font-sans"
        />
        <InputGroupAddon align="inline-end" className="gap-0.5">
          <InputGroupButton size="icon-sm" aria-label="Show key" aria-pressed={revealed} aria-controls={id} disabled={disabled} onClick={() => setRevealed(!revealed)}>
            {revealed ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
          </InputGroupButton>
          {copyable && (
            <CopyButton aria-label="Copy key" disabled={disabled} value={() => group.current?.querySelector("input")?.value ?? ""} />
          )}
        </InputGroupAddon>
      </InputGroup>
      <div id={`${id}-note`} role="status" className={cn("flex min-h-4 items-start gap-1.5 text-caption text-muted-foreground", !note && "hidden")}>
        {result && <StatusIcon aria-hidden status={result.icon} className={cn("mt-px size-3.5", status === "revoked" && "text-destructive")} />}
        <span className={cn("min-w-0", (status === "invalid" || status === "revoked") && "text-destructive-ink")}>{note}</span>
      </div>
    </div>
  )
}

export { SecretField }
export type { SecretFieldProps, SecretStatus }
