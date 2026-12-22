"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RefundScene, type SceneOptions } from "@/components/sections/how-it-works-section-scene"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type HowItWorksStep = {
  /** A link to #id lands on this step, in every layout. */
  id: string
  title: string
  description: string
  /** Playing stops here until the reader acts in the scene or moves on. */
  waits?: boolean
}

type HowItWorksSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  steps?: HowItWorksStep[]
  /** Draws the product at a step. Return the same component every time, so it changes state instead of being replaced. */
  scene?: (step: number, options: SceneOptions) => React.ReactNode
  variant?: "tabs" | "scroll"
  autoPlay?: boolean
  defaultStep?: number
  /** Seconds each step stays while playing. */
  hold?: number
}

const HOW_STEPS: HowItWorksStep[] = [
  { id: "how-connect", title: "Connect your tools", description: "Choose what it may read and what needs a yes. Nothing else is in reach." },
  { id: "how-ask", title: "Ask in plain words", description: "It writes a plan first, then works through it where you can watch." },
  { id: "how-approve", waits: true, title: "Approve what matters", description: "Money, messages and deletions stop here, with the exact command in view." },
  { id: "how-done", title: "Read the record", description: "You get the result, and a log of who approved what." },
]

const refundScene = (step: number, options: SceneOptions) => <RefundScene step={step} {...options} />

// The wide and stacked layouts both hold every step, so an id would match a hidden one half the time.
function useStepLinks(root: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const land = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      const step = [...(root.current?.querySelectorAll<HTMLElement>("[data-step]") ?? [])].find((item) => item.dataset.step === id && item.getClientRects().length)
      if (!step) return
      step.scrollIntoView({ block: step.querySelector("[data-solo]") ? "start" : "center" })
      if (step.role === "tab") step.click()
    }
    land()
    window.addEventListener("hashchange", land)
    return () => window.removeEventListener("hashchange", land)
  }, [root])
}

function StepNumber({ index, on }: { index: number; on?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full text-caption font-medium tabular-nums transition-colors duration-[220ms] motion-reduce:transition-none",
        on ? "bg-primary text-primary-foreground" : "bg-wash text-ink-64"
      )}
    >
      {index + 1}
    </span>
  )
}

const TITLE = "text-title font-medium text-foreground"
const BODY = "text-label font-normal text-pretty text-muted-foreground"
const WELL = "@container min-w-0 rounded-xl bg-stage p-2"

function Stacked({ steps, scene, className }: { steps: HowItWorksStep[]; scene: NonNullable<HowItWorksSectionProps["scene"]>; className?: string }) {
  return (
    <ol className={cn("flex flex-col gap-12", className)}>
      {steps.map((step, index) => (
        <li key={step.id} data-step={step.id} className="grid scroll-mt-24 items-start gap-5 @3xl:grid-cols-2 @3xl:gap-16">
          <div className="flex gap-3">
            <StepNumber index={index} />
            <div className="flex flex-col gap-1.5 pt-0.5">
              <h3 className={TITLE}>{step.title}</h3>
              <p className={BODY}>{step.description}</p>
            </div>
          </div>
          <div data-solo className={WELL}>{scene(index, { solo: true })}</div>
        </li>
      ))}
    </ol>
  )
}

function Tabbed({ steps, scene, autoPlay, defaultStep, hold }: Required<Pick<HowItWorksSectionProps, "steps" | "scene" | "autoPlay" | "defaultStep" | "hold">>) {
  const ref = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const seen = useInView(ref, { amount: 0.4 })
  const [step, setStep] = React.useState(defaultStep)
  const [playing, setPlaying] = React.useState(autoPlay)
  const end = steps.length - 1
  const waits = !!steps[step].waits && step < end
  const running = playing && seen && !reduce && step < end && !waits
  const goTo = (next: number) => {
    setPlaying(false)
    setStep(next)
  }

  return (
    <Tabs ref={ref} orientation="vertical" value={steps[step].id} onValueChange={(value) => goTo(steps.findIndex(({ id }) => id === value))} className="hidden items-stretch gap-10 @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] @5xl:gap-16">
      <div className="flex flex-col justify-center gap-4">
        <TabsList activateOnFocus aria-label="Steps" className="w-full gap-1 bg-transparent p-0 [&_[data-slot=tabs-indicator]]:rounded-lg! [&_[data-slot=tabs-indicator]]:bg-stage! [&_[data-slot=tabs-indicator]]:shadow-none!">
          {steps.map((item, index) => (
            <TabsTrigger key={item.id} data-step={item.id} value={item.id} className="h-auto! items-start gap-3 rounded-lg! p-4 pb-2.5 text-left whitespace-normal motion-safe:active:not-disabled:not-aria-disabled:scale-[0.98]">
              <StepNumber index={index} on={index === step} />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
                <span className={TITLE}>{item.title}</span>
                <span className={BODY}>{item.description}</span>
                {/* The bar is the clock: the next step starts when it fills. */}
                <span aria-hidden className={cn("mt-1.5 block h-0.5 overflow-hidden rounded-full transition-colors", running && index === step && "bg-rule")}>
                  {running && index === step && (
                    <motion.span
                      key={step}
                      className="block h-full origin-left bg-foreground"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: hold, ease: "linear" }}
                      onAnimationComplete={() => setStep(step + 1)}
                    />
                  )}
                </span>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {autoPlay && (
          <Button
            variant="ghost"
            size="sm"
            className="ms-3 self-start text-ink-64 hover:text-foreground motion-reduce:hidden"
            onClick={() => {
              if (step === end) setStep(0)
              if (waits) setStep(step + 1)
              setPlaying(step === end || waits || !playing)
            }}
          >
            {playing && !waits && step < end ? <PauseIcon data-icon="inline-start" aria-hidden /> : <PlayIcon data-icon="inline-start" aria-hidden />}
            {step === end ? "Play again" : waits ? "Skip ahead" : playing ? "Pause" : "Play"}
          </Button>
        )}
      </div>
      <TabsContent value={steps[step].id} className={cn(WELL, "rounded-xl @xl:p-5")}>
        {scene(step, { goTo })}
      </TabsContent>
    </Tabs>
  )
}

function Scrolled({ steps, scene }: Required<Pick<HowItWorksSectionProps, "steps" | "scene">>) {
  const list = React.useRef<HTMLOListElement>(null)
  const [step, setStep] = React.useState(0)

  React.useEffect(() => {
    const items = [...(list.current?.children ?? [])]
    // Only watches the page scroll past. The step under the middle of the screen is the current one.
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((candidate) => candidate.isIntersecting)
      if (entry) setStep(items.indexOf(entry.target))
    }, { rootMargin: "-50% 0px -49% 0px" })
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [steps])

  return (
    <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-10 motion-safe:@3xl:grid @5xl:gap-16">
      <ol ref={list}>
        {steps.map((item, index) => (
          <li key={item.id} data-step={item.id} aria-current={index === step ? "step" : undefined} className="flex min-h-[440px] items-center last:min-h-[660px] last:items-start last:pt-40">
            <a href={`#${item.id}`} className={cn("focus-ring flex gap-3 rounded-lg p-4 transition-opacity duration-[260ms] motion-reduce:transition-none", index !== step && "opacity-45 hover:opacity-100 focus-visible:opacity-100")}>
              <StepNumber index={index} on={index === step} />
              <span className="flex flex-col gap-2">
                <span className="text-heading font-medium text-foreground">{item.title}</span>
                <span className="text-title font-normal text-pretty text-muted-foreground">{item.description}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
      <div>
        <div className={cn(WELL, "sticky top-20 @xl:p-5")}>{scene(step, {})}</div>
      </div>
    </div>
  )
}

function HowItWorksSection({
  eyebrow = "How it works",
  title = "Four steps, one of them yours.",
  description = "Follow one refund from the first message to the log.",
  steps = HOW_STEPS,
  scene = refundScene,
  variant = "tabs",
  autoPlay = true,
  defaultStep = 0,
  hold = 5,
  className,
  ...props
}: HowItWorksSectionProps) {
  const id = React.useId()
  const root = React.useRef<HTMLElement>(null)
  useStepLinks(root)
  const scroll = variant === "scroll"
  return (
    <section ref={root} data-slot="how-it-works-section" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD)}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        <div className={cn("mt-12", scroll ? "@3xl:mt-8" : "@3xl:mt-16")}>
          {scroll ? <Scrolled steps={steps} scene={scene} /> : <Tabbed steps={steps} scene={scene} autoPlay={autoPlay} defaultStep={defaultStep} hold={hold} />}
          {/* One picture per step, for narrow containers and for people who asked for less motion. */}
          <Stacked steps={steps} scene={scene} className={scroll ? "motion-safe:@3xl:hidden" : "@3xl:hidden"} />
        </div>
      </div>
    </section>
  )
}

export { HowItWorksSection, HOW_STEPS }
export type { HowItWorksSectionProps, HowItWorksStep, SceneOptions }
