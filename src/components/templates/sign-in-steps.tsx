"use client"

import * as React from "react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { ArrowLeftIcon, CheckIcon, MailCheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"
import { AUTH_MS, RESEND_SECONDS } from "@/components/templates/sign-in-data"

/** Seconds until the user may ask for another code or link. */
function useResend() {
  const [left, setLeft] = React.useState(RESEND_SECONDS)
  const [sent, setSent] = React.useState(0)
  React.useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return {
    left,
    sent,
    resend: () => {
      setLeft(RESEND_SECONDS)
      setSent((n) => n + 1)
    },
  }
}

function ResendRow({ label, noun }: { label: string; noun: string }) {
  const { left, sent, resend } = useResend()
  return (
    <p className="text-ui text-muted-foreground">
      {/* Only the message is live, or the countdown would be read out every second. */}
      <span aria-live="polite">{sent > 0 && left > 0 ? `A new ${noun} is on its way.` : label}</span>{" "}
      {left > 0 ? (
        <span className="tabular-nums">Resend in 0:{String(left).padStart(2, "0")}</span>
      ) : (
        <button type="button" onClick={resend} className="focus-ring rounded-xs font-medium text-foreground underline-offset-4 hover:underline">
          Resend {noun}
        </button>
      )}
    </p>
  )
}

function StepHeader({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <span className="grid size-11 place-items-center rounded-full bg-wash text-ink-3 [&_svg]:size-5">{icon}</span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-heading font-medium text-foreground">{title}</h1>
        <p className="text-label font-normal text-muted-foreground">{children}</p>
      </div>
    </div>
  )
}

function BackButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <Button variant="ghost" size="sm" onClick={onClick} className="-ml-2 self-start text-ink-64 hover:text-foreground">
      <ArrowLeftIcon aria-hidden data-icon="inline-start" />
      {children}
    </Button>
  )
}

function VerifyStep({ email, onVerified, onBack }: { email: string; onVerified: () => void; onBack: () => void }) {
  const [code, setCode] = React.useState("")
  const [checking, setChecking] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!checking) return
    const timer = setTimeout(() => {
      setChecking(false)
      // The demo has no backend: 000000 plays the wrong-code path, any other code passes.
      if (code === "000000") {
        setError("That code is not right. Check the newest email and try again.")
        setCode("")
        return
      }
      onVerified()
    }, AUTH_MS)
    return () => clearTimeout(timer)
  }, [checking, code, onVerified])

  return (
    <div className="flex flex-col gap-6">
      <BackButton onClick={onBack}>Use a different email</BackButton>
      <StepHeader icon={<MailCheckIcon aria-hidden />} title="Check your email">
        Enter the 6 digit code we sent to <span className="font-medium text-foreground">{email || "your email"}</span>.
      </StepHeader>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (code.length === 6) setChecking(true)
        }}
      >
        <InputOTP
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={code}
          autoFocus
          aria-label="Verification code"
          aria-describedby={error ? "sign-in-code-error" : undefined}
          onChange={(next) => {
            if (checking) return
            setCode(next)
            setError(null)
          }}
          onComplete={() => setChecking(true)}
        >
          <InputOTPGroup>
            {[0, 1, 2].map((i) => (
              <InputOTPSlot key={i} index={i} aria-invalid={error ? true : undefined} />
            ))}
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            {[3, 4, 5].map((i) => (
              <InputOTPSlot key={i} index={i} aria-invalid={error ? true : undefined} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <FieldError id="sign-in-code-error">{error}</FieldError>
        <Button type="submit" size="lg" loading={checking} disabled={code.length < 6} className="mt-1 w-full">
          Verify
        </Button>
      </form>
      <ResendRow label="No email yet?" noun="code" />
    </div>
  )
}

function MagicStep({ email, reset, onUseCode, onBack }: { email: string; reset: boolean; onUseCode: () => void; onBack: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <BackButton onClick={onBack}>Back to sign in</BackButton>
      <StepHeader icon={<MailCheckIcon aria-hidden />} title={reset ? "Reset your password" : "Check your email"}>
        {reset ? "We sent a reset link to " : "We sent a sign-in link to "}
        <span className="font-medium text-foreground">{email}</span>. It works once and expires in 15 minutes.
      </StepHeader>
      <div className="flex flex-col gap-2">
        <Button size="lg" variant="secondary" onClick={onUseCode} className="w-full">
          Enter a code instead
        </Button>
      </div>
      <ResendRow label="Nothing in your inbox? Check spam, or" noun="link" />
    </div>
  )
}

function DoneStep({ title, detail, productName, onRestart }: { title: string; detail: string; productName: string; onRestart: () => void }) {
  return (
    <div className="flex flex-col gap-6" role="status">
      <span className="grid size-11 place-items-center rounded-full bg-[color-mix(in_srgb,var(--pt-ok)_14%,var(--card))] text-ok transition-[scale,opacity] duration-[420ms] ease-pop starting:scale-50 starting:opacity-0 motion-reduce:transition-none">
        <CheckIcon aria-hidden className="size-5" />
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-heading font-medium text-foreground">{title}</h1>
        <p className="text-label font-normal text-pretty text-muted-foreground">{detail}</p>
      </div>
      <div className="flex flex-col gap-2">
        <Button size="lg" className="w-full">
          Continue to {productName}
        </Button>
        <Button size="lg" variant="ghost" onClick={onRestart} className="w-full text-ink-64 hover:text-foreground">
          Sign out
        </Button>
      </div>
    </div>
  )
}

export { DoneStep, MagicStep, VerifyStep }
