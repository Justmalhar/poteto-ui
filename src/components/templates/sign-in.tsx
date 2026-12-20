"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { QUOTE, SSO_PROVIDERS, type SignInMode, type SignInQuote, type SignInStep, type SsoProvider } from "@/components/templates/sign-in-data"
import { SignInForm } from "@/components/templates/sign-in-form"
import { SignInPanel } from "@/components/templates/sign-in-panel"
import { DoneStep, MagicStep, VerifyStep } from "@/components/templates/sign-in-steps"

type SignInProps = React.ComponentProps<"div"> & {
  defaultMode?: SignInMode
  defaultStep?: SignInStep
  defaultEmail?: string
  productName?: string
  providers?: SsoProvider[]
  /** The quote in the side panel. Pass null to drop the panel. */
  quote?: SignInQuote | null
}

function SignIn({
  defaultMode = "sign-in",
  defaultStep = "form",
  defaultEmail = "",
  productName = "Poteto",
  providers = SSO_PROVIDERS,
  quote = QUOTE,
  className,
  ...props
}: SignInProps) {
  const reduce = useReducedMotion()
  const [mode, setMode] = React.useState(defaultMode)
  const [step, setStep] = React.useState(defaultStep)
  const [email, setEmail] = React.useState(defaultEmail)
  const [reset, setReset] = React.useState(false)
  const [via, setVia] = React.useState<string | null>(null)

  const restart = () => {
    setStep("form")
    setVia(null)
  }

  const done =
    mode === "sign-up"
      ? { title: "Your account is ready", detail: `${email} is verified. Your first chat is one click away.` }
      : { title: "You are signed in", detail: via ? `Signed in with ${via}.` : `Signed in as ${email}.` }

  const body = {
    form: (
      <SignInForm
        mode={mode}
        productName={productName}
        providers={providers}
        defaultEmail={email}
        onModeChange={setMode}
        onPassword={(next) => {
          setEmail(next)
          setStep("verify")
        }}
        onMagicLink={(next, isReset) => {
          setEmail(next)
          setReset(isReset)
          setStep("magic")
        }}
        onSso={(provider) => {
          setVia(provider.label)
          setStep("done")
        }}
      />
    ),
    verify: <VerifyStep email={email} onVerified={() => setStep("done")} onBack={restart} />,
    magic: <MagicStep email={email} reset={reset} onUseCode={() => setStep("verify")} onBack={restart} />,
    done: <DoneStep title={done.title} detail={done.detail} productName={productName} onRestart={restart} />,
  }[step]

  return (
    <div data-slot="sign-in" className={cn("@container relative flex h-full min-h-0 w-full bg-background", className)} {...props}>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="flex h-16 shrink-0 items-center gap-2.5 px-5 @md:px-8">
          <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
            <SparklesIcon aria-hidden className="size-4" />
          </span>
          <span className="text-title font-medium text-foreground">{productName}</span>
        </header>
        <main className="flex flex-1 flex-col justify-center px-5 pt-4 pb-12 @md:px-8">
          <div className="mx-auto w-full max-w-[360px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reduce ? 0.16 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {body}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      {quote && (
        <div className="hidden w-[44%] max-w-[640px] shrink-0 @2xl:flex [&>aside]:flex-1">
          <SignInPanel quote={quote} productName={productName} />
        </div>
      )}
    </div>
  )
}

export { SignIn }
export type { SignInProps }
