"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowLeftIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { INTERESTS } from "@/components/templates/onboarding-data"
import { OnboardingReady } from "@/components/templates/onboarding-ready"
import { ConnectStep, InterestsStep, WelcomeStep } from "@/components/templates/onboarding-steps"
import { TryStep } from "@/components/templates/onboarding-try"

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const STEPS = ["Welcome", "Interests", "Tools", "Try it"]
const CONNECT_MS = 900

type OnboardingProps = React.ComponentProps<"div"> & {
  defaultInterests?: string[]
}

function Onboarding({ defaultInterests = [], className, ...props }: OnboardingProps) {
  const reduce = useReducedMotion()
  const [step, setStep] = React.useState(0)
  const [direction, setDirection] = React.useState(1)
  const [done, setDone] = React.useState(false)
  const [picked, setPicked] = React.useState<string[]>(defaultInterests)
  const [connected, setConnected] = React.useState<Record<string, "busy" | "on">>({})
  const [tried, setTried] = React.useState(false)
  const scroller = React.useRef<HTMLDivElement>(null)

  const busyTool = Object.entries(connected).find(([, state]) => state === "busy")?.[0]
  React.useEffect(() => {
    if (!busyTool) return
    const timer = setTimeout(() => setConnected((prev) => ({ ...prev, [busyTool]: "on" })), CONNECT_MS)
    return () => clearTimeout(timer)
  }, [busyTool])

  const go = (next: number) => {
    if (next >= STEPS.length) {
      setDone(true)
      return
    }
    setDirection(next > step ? 1 : -1)
    setStep(Math.max(0, next))
    scroller.current?.scrollTo({ top: 0 })
  }

  const restart = () => {
    setDone(false)
    setDirection(-1)
    setStep(0)
    setTried(false)
  }

  const chosen = INTERESTS.filter((i) => picked.includes(i.id))
  const interest = chosen[0] ?? INTERESTS[0]
  const canContinue = step !== 1 || picked.length > 0
  const last = step === STEPS.length - 1

  if (done) {
    return (
      <div data-slot="onboarding" className={cn("@container/onb flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
        <OnboardingReady suggestions={(chosen.length ? chosen : INTERESTS.slice(0, 3)).slice(0, 3).map((i) => i.prompt)} onRestart={restart} />
      </div>
    )
  }

  const slide = reduce ? 0 : 32
  const body = [
    <WelcomeStep key="welcome" />,
    <InterestsStep key="interests" picked={picked} onToggle={(id) => setPicked((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))} />,
    <ConnectStep key="tools" connected={connected} onConnect={(id) => setConnected((prev) => ({ ...prev, [id]: "busy" }))} />,
    <TryStep key={`try-${interest.id}`} interest={interest} onReplied={() => setTried(true)} />,
  ][step]

  return (
    <div data-slot="onboarding" className={cn("@container/onb flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <header className="mx-auto flex h-14 w-full max-w-[880px] shrink-0 items-center gap-4 px-4 @2xl/onb:px-8">
        <div
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-valuetext={`Step ${step + 1} of ${STEPS.length}, ${STEPS[step]}`}
          className="flex min-w-0 flex-1 items-center gap-1.5 @2xl/onb:max-w-[320px]"
        >
          {STEPS.map((label, i) => (
            <span key={label} className="relative h-1 flex-1 overflow-hidden rounded-full bg-track">
              <span
                className="absolute inset-0 origin-left rounded-full bg-primary transition-[scale] duration-[420ms] ease-fold motion-reduce:duration-[1ms]"
                style={{ scale: i <= step ? "1 1" : "0 1" }}
              />
            </span>
          ))}
        </div>
        <span className="shrink-0 text-caption text-muted-foreground tabular-nums">
          {step + 1} of {STEPS.length}
        </span>
        <span className="hidden flex-1 @2xl/onb:block" />
        <Button variant="ghost" size="sm" onClick={() => go(step + 1)} className="shrink-0 text-ink-64 hover:text-foreground">
          Skip
        </Button>
      </header>

      <main ref={scroller} className="@container min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-[880px] flex-col justify-center px-4 py-6 @2xl/onb:px-8">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.section
              key={step}
              aria-label={STEPS[step]}
              custom={direction}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * slide }),
                center: { opacity: 1, x: 0 },
                exit: (d: number) => ({ opacity: 0, x: d * -slide }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reduce ? { duration: 0.16 } : { ...snappy, opacity: { duration: 0.16 } }}
            >
              {body}
            </motion.section>
          </AnimatePresence>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-[880px] shrink-0 items-center gap-2 px-4 pt-2 pb-[max(env(safe-area-inset-bottom),16px)] @2xl/onb:px-8">
        <Button variant="ghost" onClick={() => go(step - 1)} disabled={step === 0} className={cn(step === 0 && "invisible")}>
          <ArrowLeftIcon aria-hidden data-icon="inline-start" />
          Back
        </Button>
        <span className="flex-1" />
        <Button onClick={() => go(step + 1)} disabled={!canContinue} className="min-w-28">
          {last ? (tried ? "Start chatting" : "Finish") : step === 0 ? "Get started" : "Continue"}
        </Button>
      </footer>
    </div>
  )
}

export { Onboarding }
export type { OnboardingProps }
