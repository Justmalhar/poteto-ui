"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react"
import { CloudSunIcon } from "lucide-react"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { Reasoning } from "@/components/ai/reasoning"
import { ToolCall } from "@/components/ai/tool-call"
import { WeatherCard } from "@/components/generative/weather-card"
import { cn } from "@/lib/utils"
import { snappy } from "./motion"
import { LISBON } from "./story-data"

const STEPS = [
  { slug: "composer", title: "Composer", text: "The draft, the model and the context left, in one pill that grows with what you type." },
  { slug: "reasoning", title: "Reasoning", text: "The model thinks out loud while it works, then folds the thought away into one line." },
  { slug: "tool-call", title: "Tool call", text: "Each call shows its name, arguments and status, and opens to the raw result." },
  { slug: "weather-card", title: "Answer card", text: "The tool result comes back as a card, not a paragraph, in a frame every card shares." },
  { slug: "message-actions", title: "Message actions", text: "Copy, retry and feedback sit under the reply, ready when the answer is." },
]

const QUESTION = "Will it rain in Lisbon this weekend?"
const THOUGHTS = "They are asking about Saturday and Sunday in Lisbon. Fetch the five day forecast and look at the weekend."
const ANSWER = "Yes, bring an umbrella. Saturday and Sunday both bring rain, and it clears by Tuesday."
const enter = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: snappy }

// A tall section whose inner frame pins to the viewport; scroll progress through it picks the step.
// Wide screens list every step beside the panel; phones show the current step's caption above it.
export function ScrollStory() {
  const section = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] })
  const fill = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  useMotionValueEvent(scrollYProgress, "change", (value) => setStep(Math.min(STEPS.length - 1, Math.floor(value * STEPS.length))))

  return (
    <section ref={section} aria-labelledby="story" className="relative mt-24 h-[220vh] md:mt-40">
      <div className="sticky top-14 flex h-[calc(100svh-3.5rem)] items-center">
        <div className="mx-auto grid w-full max-w-[1264px] gap-5 px-5 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,600px)] lg:items-center lg:gap-20">
          <div className="flex flex-col gap-4 lg:gap-12">
            <div className="flex flex-col gap-2 lg:gap-3">
              <p className="text-label font-medium text-ink-64">Anatomy of a reply</p>
              {/* 28 on phones, where the panel needs the height; 48 beside it on wide screens. */}
              <h2 id="story" className="font-display text-[28px]/[32px] font-semibold tracking-[-0.03em] text-balance lg:text-[48px]/[52px]">
                Five components, one answer.
              </h2>
            </div>
            <div className="relative flex gap-6">
              {/* A hairline rail that fills as the reader scrolls through the five steps. */}
              <div aria-hidden className="relative hidden w-px shrink-0 bg-track lg:block">
                <motion.div className="absolute inset-0 origin-top bg-foreground" style={{ scaleY: fill }} />
              </div>
              <ol className="flex flex-col lg:gap-5">
                {STEPS.map((entry, index) => {
                  const active = index === step
                  return (
                    <li key={entry.slug} aria-current={active ? "step" : undefined} className={cn("flex-col gap-1.5", active ? "flex" : "hidden lg:flex")}>
                      <div className="flex items-baseline gap-3">
                        <span className="w-5 shrink-0 font-mono text-caption text-muted-foreground tabular-nums">0{index + 1}</span>
                        <Link
                          href={`/components/${entry.slug}`}
                          className={cn(
                            "focus-ring rounded-xs font-display text-heading font-semibold tracking-[-0.02em] transition-colors duration-[260ms] ease-out-soft hover:text-foreground lg:text-[28px]/[34px]",
                            active ? "text-foreground" : "text-ink-52"
                          )}
                        >
                          {entry.title}
                        </Link>
                      </div>
                      <p className={cn("max-w-sm pl-8 text-ui font-normal text-pretty text-muted-foreground lg:text-prose", !active && "lg:hidden")}>{entry.text}</p>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>
          <StoryPanel step={step} />
        </div>
      </div>
    </section>
  )
}

function StoryPanel({ step }: { step: number }) {
  return (
    // The same material as the hero: a white slab, flat on a stage well with an 8px bezel.
    <div className="rounded-[36px] bg-stage p-2">
    <div className="flex h-[min(540px,calc(100svh-16rem))] flex-col overflow-hidden rounded-xl bg-card lg:h-[min(600px,calc(100svh-9rem))]">
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-hidden px-4 pt-6 mask-t-from-85% md:px-6">
        {/* An earlier turn, already faded by the top mask, so the panel reads as a thread in progress. */}
        <div className="flex flex-col gap-4 opacity-60">
          <Message role="user" animate={false}>
            Find a direct flight to Lisbon on Friday morning.
          </Message>
          <Message role="assistant" animate={false}>
            TAP 1352 leaves at 7:40 and lands at 10:05. I held a window seat until tonight.
          </Message>
        </div>
        <AnimatePresence initial={false}>
          {step >= 1 && (
            <motion.div key="user" layout="position" {...enter}>
              <Message role="user">{QUESTION}</Message>
            </motion.div>
          )}
          {step >= 1 && (
            <motion.div key="assistant" layout="position" {...enter}>
              <Message role="assistant" footer={step >= 4 ? <MessageActions content={ANSWER} reveal="always" /> : undefined}>
                <div className="flex flex-col gap-3">
                  <Reasoning streaming={step === 1} duration={2}>
                    {THOUGHTS}
                  </Reasoning>
                  {step >= 2 && (
                    <motion.div {...enter}>
                      <ToolCall
                        name="Get forecast"
                        icon={<CloudSunIcon />}
                        description="Lisbon, 5 days"
                        status={step === 2 ? "running" : "done"}
                        duration={step === 2 ? undefined : 0.8}
                      />
                    </motion.div>
                  )}
                  {step >= 3 && (
                    <motion.div
                      initial={{ opacity: 0, y: 28, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 18, mass: 0.6 }}
                      className="flex flex-col gap-3"
                    >
                      <WeatherCard data={LISBON} />
                      <p>{ANSWER}</p>
                    </motion.div>
                  )}
                </div>
              </Message>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div inert className="shrink-0 p-3 md:p-4">
        <Composer value={step === 0 ? QUESTION : ""} status={step >= 1 && step < 4 ? "streaming" : "idle"} placeholder="Ask a follow-up" />
      </div>
    </div>
    </div>
  )
}
