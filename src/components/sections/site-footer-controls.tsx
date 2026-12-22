"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const subscribeNever = () => () => {}

// The stored theme is only known in the browser, so nothing is pressed until hydration finishes.
function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const hydrated = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const value = hydrated && theme ? [theme] : []
  return (
    <ToggleGroup size="sm" value={value} onValueChange={(next) => next[0] && setTheme(next[0])} aria-label="Theme" className={className}>
      <ToggleGroupItem value="system" aria-label="System theme">
        <MonitorIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="light" aria-label="Light theme">
        <SunIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="dark" aria-label="Dark theme">
        <MoonIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type NewsletterProps = {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Called with a valid address. Return a promise to hold the button until it settles; reject to show the error. */
  onSubscribe?: (email: string) => void | Promise<void>
  /** Shown once it worked. */
  successText?: (email: string) => React.ReactNode
  className?: string
}

function FooterNewsletter({
  title = "The Poteto letter",
  description = "What shipped and what we learned, once a month.",
  onSubscribe,
  successText = (address) => <>Subscribed. The next letter goes to {address}.</>,
  className,
}: NewsletterProps) {
  const id = React.useId()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const [subscribedEmail, setSubscribedEmail] = React.useState<string | null>(null)

  function fail(message: string) {
    setError(message)
    inputRef.current?.focus()
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (pending) return
    const value = email.trim()
    if (!value) return fail("Enter your email address.")
    if (!EMAIL.test(value)) return fail("Check the address for a missing @ or domain.")
    setError(null)
    setPending(true)
    try {
      await onSubscribe?.(value)
      setSubscribedEmail(value)
    } catch (reason) {
      fail(reason instanceof Error ? reason.message : "Something went wrong. Try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${id}-title`} className={cn("flex w-full max-w-sm flex-col gap-2", className)}>
      <h3 id={`${id}-title`} className="text-ui font-medium text-foreground">
        {title}
      </h3>
      {description && <p className="text-ui font-normal text-pretty text-muted-foreground">{description}</p>}
      {subscribedEmail ? (
        <p role="status" className="mt-1 flex min-h-9 items-center gap-2 text-ui font-medium text-foreground">
          <CheckIcon aria-hidden className="size-4 shrink-0 text-ok" strokeWidth={2.5} />
          <span className="min-w-0 break-words">{successText(subscribedEmail)}</span>
        </p>
      ) : (
        <div className="mt-1 flex gap-1.5">
          <label htmlFor={`${id}-email`} className="sr-only">
            Email address
          </label>
          <input
            ref={inputRef}
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            placeholder="you@company.com"
            value={email}
            readOnly={pending}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError(null)
            }}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-9 min-w-0 flex-1 rounded-full bg-card px-4 text-title text-foreground shadow-ring outline-none transition-shadow duration-[160ms] placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ring)] aria-invalid:shadow-[0_0_0_1px_var(--destructive)] md:text-ui motion-reduce:transition-none"
          />
          <Button type="submit" variant="secondary" loading={pending}>
            Subscribe
          </Button>
        </div>
      )}
      <p id={`${id}-error`} aria-live="polite" className="min-h-4 text-caption text-destructive">
        {error}
      </p>
    </form>
  )
}

export { ThemeToggle, FooterNewsletter }
export type { NewsletterProps }
