"use client"

import * as React from "react"
import { CircleAlertIcon, EyeIcon, EyeOffIcon, MailIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { AUTH_MS, EMAIL_RE, MIN_PASSWORD, passwordScore, type SignInMode, type SsoProvider } from "@/components/templates/sign-in-data"

type Values = { name: string; email: string; password: string }
type Errors = Partial<Record<keyof Values, string>>
type Pending = { kind: "password" } | { kind: "magic" } | { kind: "sso"; provider: SsoProvider }

type SignInFormProps = {
  mode: SignInMode
  productName: string
  providers: SsoProvider[]
  defaultEmail?: string
  onModeChange: (mode: SignInMode) => void
  onPassword: (email: string) => void
  onMagicLink: (email: string, reset: boolean) => void
  onSso: (provider: SsoProvider) => void
}

const STRENGTH = [
  { label: "Too short", tone: "bg-rule" },
  { label: "Weak", tone: "bg-destructive" },
  { label: "Fair", tone: "bg-warn" },
  { label: "Strong", tone: "bg-ok" },
] as const

function validate(values: Values, mode: SignInMode, only?: (keyof Values)[]) {
  const errors: Errors = {}
  const check = (key: keyof Values) => !only || only.includes(key)
  if (check("name") && mode === "sign-up" && !values.name.trim()) errors.name = "Enter your name."
  if (check("email")) {
    if (!values.email.trim()) errors.email = "Enter your email."
    else if (!EMAIL_RE.test(values.email.trim())) errors.email = "Enter an email like name@company.com."
  }
  if (check("password")) {
    if (!values.password) errors.password = "Enter your password."
    else if (mode === "sign-up" && values.password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters.`
  }
  return errors
}

function Divider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-caption text-muted-foreground">
      <span aria-hidden className="h-px flex-1 bg-border" />
      {children}
      <span aria-hidden className="h-px flex-1 bg-border" />
    </div>
  )
}

function PasswordStrength({ value }: { value: string }) {
  const score = passwordScore(value)
  const level = value.length < MIN_PASSWORD ? 0 : score
  return (
    <div className="flex items-center gap-2" aria-live="polite">
      <div aria-hidden className="flex flex-1 gap-0.5 overflow-hidden rounded-full">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={cn("h-1 flex-1 bg-track transition-colors duration-[260ms] motion-reduce:transition-none", level >= n && STRENGTH[level].tone)}
          />
        ))}
      </div>
      <span className="w-16 text-right text-caption text-muted-foreground">{value ? STRENGTH[level].label : "Strength"}</span>
    </div>
  )
}

function SignInForm({ mode, productName, providers, defaultEmail = "", onModeChange, onPassword, onMagicLink, onSso }: SignInFormProps) {
  const id = React.useId()
  const formRef = React.useRef<HTMLFormElement>(null)
  const [values, setValues] = React.useState<Values>({ name: "", email: defaultEmail, password: "" })
  const [errors, setErrors] = React.useState<Errors>({})
  const [submitted, setSubmitted] = React.useState(false)
  const [reveal, setReveal] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState<Pending | null>(null)
  const signUp = mode === "sign-up"

  React.useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      setPending(null)
      if (pending.kind === "sso") return onSso(pending.provider)
      const email = values.email.trim()
      if (pending.kind === "magic") return onMagicLink(email, false)
      // The demo has no backend: a password that starts with "wrong" plays the rejected sign-in.
      if (!signUp && values.password.toLowerCase().startsWith("wrong")) {
        setFailure("That email and password do not match. Try again, or get a sign-in link instead.")
        return
      }
      onPassword(email)
    }, AUTH_MS)
    return () => clearTimeout(timer)
  }, [pending, values, signUp, onSso, onMagicLink, onPassword])

  const set = (key: keyof Values) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [key]: event.target.value }
    setValues(next)
    setFailure(null)
    if (submitted) setErrors(validate(next, mode))
  }

  const focusFirst = (found: Errors) => {
    const first = (["name", "email", "password"] as const).find((key) => found[key])
    if (first) formRef.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    const found = validate(values, mode)
    setErrors(found)
    if (Object.keys(found).length) return focusFirst(found)
    setPending({ kind: "password" })
  }

  const magic = () => {
    const found = validate(values, mode, ["email"])
    setErrors(found)
    if (found.email) return focusFirst(found)
    setPending({ kind: "magic" })
  }

  const forgot = () => {
    const found = validate(values, mode, ["email"])
    setErrors(found)
    if (found.email) return focusFirst(found)
    onMagicLink(values.email.trim(), true)
  }

  const busy = pending !== null
  const describe = (key: keyof Values) => (errors[key] ? `${id}-${key}-error` : undefined)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-heading font-medium text-foreground">{signUp ? "Create your account" : "Welcome back"}</h1>
        <p className="text-label font-normal text-muted-foreground">
          {signUp ? `Start free on ${productName}. No card needed.` : `Sign in to ${productName} to pick up where you left off.`}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {providers.map((provider) => (
          <Button
            key={provider.id}
            type="button"
            variant="outline"
            disabled={busy && !(pending?.kind === "sso" && pending.provider.id === provider.id)}
            loading={pending?.kind === "sso" && pending.provider.id === provider.id}
            onClick={() => setPending({ kind: "sso", provider })}
            aria-label={`Continue with ${provider.label}`}
            className="min-w-0 px-2"
          >
            <provider.icon aria-hidden className="text-ink-3" />
            <span className="truncate">{provider.label}</span>
          </Button>
        ))}
      </div>

      <Divider>or with email</Divider>

      <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-4">
        {signUp && (
          <Field data-invalid={errors.name ? true : undefined}>
            <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
            <Input
              id={`${id}-name`}
              name="name"
              autoComplete="name"
              placeholder="Ada Okafor"
              value={values.name}
              onChange={set("name")}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describe("name")}
            />
            <FieldError id={`${id}-name-error`}>{errors.name}</FieldError>
          </Field>
        )}
        <Field data-invalid={errors.email ? true : undefined}>
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@company.com"
            value={values.email}
            onChange={set("email")}
            onBlur={() => values.email && setErrors((prev) => ({ ...prev, email: validate(values, mode, ["email"]).email }))}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describe("email")}
          />
          <FieldError id={`${id}-email-error`}>{errors.email}</FieldError>
        </Field>
        <Field data-invalid={errors.password ? true : undefined}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
            {!signUp && (
              <button
                type="button"
                onClick={forgot}
                className="focus-ring rounded-xs text-ui text-muted-foreground underline-offset-4 transition-colors duration-[160ms] hover:text-foreground hover:underline"
              >
                Forgot password?
              </button>
            )}
          </div>
          <InputGroup>
            <InputGroupInput
              id={`${id}-password`}
              name="password"
              type={reveal ? "text" : "password"}
              autoComplete={signUp ? "new-password" : "current-password"}
              placeholder={signUp ? `At least ${MIN_PASSWORD} characters` : "Your password"}
              value={values.password}
              onChange={set("password")}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={describe("password")}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                aria-label={reveal ? "Hide password" : "Show password"}
                aria-pressed={reveal}
                onClick={() => setReveal((v) => !v)}
                className="text-ink-3 hover:text-foreground"
              >
                {reveal ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {signUp && <PasswordStrength value={values.password} />}
          <FieldError id={`${id}-password-error`}>{errors.password}</FieldError>
        </Field>

        {failure && (
          <Alert variant="destructive" className="rounded-sm animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
            <CircleAlertIcon aria-hidden />
            <AlertDescription className="text-foreground">{failure}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="lg" loading={pending?.kind === "password"} disabled={busy} className="mt-1 w-full">
          {signUp ? "Create account" : "Sign in"}
        </Button>
        {!signUp && (
          <Button type="button" variant="secondary" size="lg" loading={pending?.kind === "magic"} disabled={busy} onClick={magic} className="w-full">
            <MailIcon aria-hidden data-icon="inline-start" />
            Email me a sign-in link
          </Button>
        )}
      </form>

      <div className="flex flex-col gap-3 text-center">
        <p className="text-ui text-muted-foreground">
          {signUp ? "Already have an account?" : `New to ${productName}?`}{" "}
          <button
            type="button"
            onClick={() => {
              setErrors({})
              setSubmitted(false)
              setFailure(null)
              onModeChange(signUp ? "sign-in" : "sign-up")
            }}
            className="focus-ring rounded-xs font-medium text-foreground underline-offset-4 hover:underline"
          >
            {signUp ? "Sign in" : "Create an account"}
          </button>
        </p>
        {signUp && (
          <p className="text-caption font-normal text-muted-foreground">
            By creating an account you agree to the Terms of Service and the Privacy Policy.
          </p>
        )}
      </div>
    </div>
  )
}

export { SignInForm }
export type { SignInFormProps }
