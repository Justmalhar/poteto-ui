"use client"

import { PotetoMark } from "@/components/templates/poteto-mark"
import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { CheckIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Toggle } from "@/components/ui/toggle"
import { INTERESTS, MOVES, TOOLS } from "@/components/templates/onboarding-data"

const POP = [0.24, 1.34, 0.38, 1] as const

function StepHeading({ title, description }: { title: React.ReactNode; description: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 text-center">
      <h2 className="font-display text-[28px]/8 font-semibold tracking-[-0.012em] text-balance text-foreground @2xl:text-[40px]/11">{title}</h2>
      <p className="text-prose text-balance text-muted-foreground">{description}</p>
    </div>
  )
}

function WelcomeStep() {
  const reduce = useReducedMotion()
  return (
    <div className="flex flex-col gap-8">
      <PotetoMark className="mx-auto size-12 text-signal" />
      <StepHeading title="Meet Poteto" description="A quick tour of what it does, then a minute of setup. You can change everything later." />
      <ol className="grid gap-3 @2xl:grid-cols-3">
        {MOVES.map((move, i) => (
          <motion.li
            key={move.title}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? { duration: 0.16 } : { duration: 0.26, ease: POP, delay: 0.12 + i * 0.06 }}
            className="flex gap-3 rounded-lg bg-card p-4 shadow-ring @2xl:flex-col @2xl:p-5"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wash text-foreground">
              <move.icon aria-hidden className="size-[18px]" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-title font-medium text-foreground">{move.title}</span>
              <span className="text-ui text-muted-foreground">{move.description}</span>
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

function InterestsStep({ picked, onToggle }: { picked: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="What will you use it for?" description="Pick a few. Poteto tunes its examples and suggestions to them." />
      <div role="group" aria-label="Interests" className="mx-auto flex max-w-[560px] flex-wrap justify-center gap-2">
        {INTERESTS.map((interest) => {
          const on = picked.includes(interest.id)
          return (
            <Toggle key={interest.id} variant="outline" size="lg" pressed={on} onPressedChange={() => onToggle(interest.id)} className="data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:shadow-none">
              {on ? <CheckIcon aria-hidden /> : <interest.icon aria-hidden />}
              {interest.label}
            </Toggle>
          )
        })}
      </div>
      <p aria-live="polite" className="text-center text-ui text-muted-foreground">
        {picked.length === 0 ? "Pick at least one to continue" : `${picked.length} selected`}
      </p>
    </div>
  )
}

function ConnectStep({ connected, onConnect }: { connected: Record<string, "busy" | "on">; onConnect: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="Connect your tools" description="Poteto only reads what you connect, and asks before it sends or changes anything." />
      <ul className="mx-auto flex w-full max-w-[480px] flex-col gap-2">
        {TOOLS.map((tool) => {
          const state = connected[tool.id]
          return (
            <li key={tool.id} className="flex items-center gap-3 rounded-lg bg-card p-3 shadow-ring">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wash text-ink-3">
                <tool.icon aria-hidden className="size-4" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label font-medium text-foreground">{tool.label}</span>
                <span className="truncate text-ui text-muted-foreground">{state === "on" ? "Connected" : tool.description}</span>
              </span>
              {state === "on" ? (
                <span className="flex h-7 items-center gap-1 px-2 text-ui text-foreground">
                  <CheckIcon aria-hidden className="size-4 text-ok" />
                  Connected
                </span>
              ) : (
                <Button size="sm" variant="secondary" loading={state === "busy"} onClick={() => onConnect(tool.id)} aria-label={`Connect ${tool.label}`} className="min-w-20">
                  Connect
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export { ConnectStep, InterestsStep, StepHeading, WelcomeStep }
