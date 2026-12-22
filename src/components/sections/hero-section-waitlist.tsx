"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type WaitlistFormProps = {
  placeholder?: string
  submitLabel?: string
  successTitle?: string
  successDescription?: (email: string) => React.ReactNode
  note?: React.ReactNode
  /** Called with a valid address. Return a promise to hold the button in its loading state until it settles; reject to show the error. */
  onJoin?: (email: string) => void | Promise<void>
  className?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

function WaitlistForm({
  placeholder = "you@company.com",
  submitLabel = "Join the waitlist",
  successTitle = "You are on the list",
  successDescription = (email) => (
    <>
      We will write to <span className="font-medium text-foreground">{email}</span> when your invite is ready.
    </>
  ),
  note = "One email when your invite is ready. Nothing else.",
  onJoin,
  className,
}: WaitlistFormProps) {
  const reduce = useReducedMotion()
  const id = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const [joined, setJoined] = React.useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (pending) return
    const value = email.trim()
    if (!value) return fail("Enter your email address.")
    if (!EMAIL.test(value)) return fail("That address looks incomplete. Check for a missing @ or domain.")
    setError(null)
    setPending(true)
    try {
      await onJoin?.(value)
      setJoined(value)
    } catch (reason) {
      fail(reason instanceof Error ? reason.message : "Something went wrong. Try again in a moment.")
    } finally {
      setPending(false)
    }
  }

  function fail(message: string) {
    setError(message)
    inputRef.current?.focus()
  }

  const fade = reduce ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -8, scale: 0.98 } }

  return (
    <div className={cn("flex w-full max-w-md flex-col items-center", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {joined ? (
          <motion.div
            key="done"
            {...fade}
            transition={reduce ? { duration: 0.16 } : snappy}
            role="status"
            className="flex w-full flex-col items-center gap-2 text-center"
          >
            <span className="grid size-10 place-items-center rounded-full bg-wash text-ok">
              <CheckIcon aria-hidden className="size-5" strokeWidth={2.5} />
            </span>
            <p className="mt-1 text-title font-medium text-foreground">{successTitle}</p>
            <p className="text-ui font-normal text-pretty text-muted-foreground">{successDescription(joined)}</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-1 text-ink-64 hover:text-foreground"
              onClick={() => {
                setJoined(null)
                setEmail("")
              }}
            >
              Use a different email
            </Button>
          </motion.div>
        ) : (
          <motion.form key="form" {...fade} transition={reduce ? { duration: 0.16 } : snappy} noValidate onSubmit={submit} className="flex w-full flex-col items-center gap-2">
            <label htmlFor={`${id}-email`} className="sr-only">
              Email address
            </label>
            <div
              className={cn(
                "flex w-full flex-col gap-1.5 rounded-xl bg-card p-1.5 shadow-ring transition-shadow duration-[160ms] focus-within:shadow-[0_0_0_1px_var(--ring)] @md:flex-row @md:rounded-full motion-reduce:transition-none",
                error && "shadow-[0_0_0_1px_var(--destructive)] focus-within:shadow-[0_0_0_1px_var(--destructive)]"
              )}
            >
              <input
                ref={inputRef}
                id={`${id}-email`}
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                placeholder={placeholder}
                value={email}
                readOnly={pending}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (error) setError(null)
                }}
                aria-invalid={!!error || undefined}
                aria-describedby={`${id}-hint`}
                className="h-10 w-full min-w-0 rounded-full bg-transparent px-4 text-title text-foreground outline-none placeholder:text-muted-foreground md:text-label"
              />
              <Button type="submit" size="lg" loading={pending} className="h-10">
                {submitLabel}
              </Button>
            </div>
            <p id={`${id}-hint`} aria-live="polite" className={cn("min-h-4 text-caption", error ? "text-destructive" : "text-muted-foreground")}>
              {error ?? note}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

export { WaitlistForm }
export type { WaitlistFormProps }
