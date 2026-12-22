"use client"

import * as React from "react"
import { LanguagesIcon, SparklesIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { StatusIcon } from "@/components/ui/status-icon"
import { HumanHandoff, type HandoffState, type HandoffSummary } from "@/components/ai/human-handoff"
import { InlineCitation } from "@/components/ai/inline-citation"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Sources, type Source } from "@/components/ai/sources"
import { BentoSlab } from "@/components/sections/bento-section"
import { useScene } from "@/components/sections/use-scene"

const NIGHT = [
  { subject: "Where is my parcel?", time: "11:42 PM" },
  { subject: "Do you ship to Norway?", time: "11:58 PM" },
  { subject: "Card was charged twice", time: "12:18 AM" },
  { subject: "Gift card will not apply", time: "1:05 AM" },
  { subject: "Cancel order 8841", time: "2:31 AM" },
  { subject: "Pan is too heavy", time: "3:02 AM" },
  { subject: "Is the blue mug lead free?", time: "3:47 AM", held: true },
  { subject: "Invoice for March", time: "4:20 AM" },
  { subject: "Kettle whistle is quiet", time: "4:48 AM" },
  { subject: "Second address for a gift", time: "5:12 AM" },
  { subject: "Broken handle, photo attached", time: "5:56 AM" },
]
const NIGHT_HOLDS = [500, ...NIGHT.map(() => 260)]

function NightShiftScene() {
  const { ref, frame, done, replay } = useScene(NIGHT_HOLDS)
  const solved = NIGHT.filter((ticket, index) => index < frame && !ticket.held).length
  return (
    <BentoSlab ref={ref} onReplay={done ? replay : undefined} replayClassName="right-2 left-auto" className="gap-6 p-5">
      <div className="flex flex-col gap-1">
        <span className="text-ui font-medium text-muted-foreground">While you slept</span>
        <span className="flex items-baseline gap-2">
          <NumberTicker value={solved} className="text-figure font-medium" />
          <span className="text-label text-muted-foreground">of {NIGHT.length} solved</span>
        </span>
      </div>
      <ul className="flex flex-col">
        {NIGHT.map((ticket, index) => {
          const seen = index < frame
          return (
            <li key={ticket.subject} className="flex min-h-9 items-center gap-3 @2xl:min-h-12">
              <StatusIcon status={!seen ? (index === frame ? "running" : "queued") : ticket.held ? "waiting" : "done"} />
              <span className={cn("min-w-0 truncate text-ui font-medium transition-colors duration-[220ms]", !seen && "text-muted-foreground")}>{ticket.subject}</span>
              <span className="ms-auto shrink-0 text-caption text-muted-foreground tabular-nums">{ticket.time}</span>
            </li>
          )
        })}
      </ul>
      <p className={cn("mt-auto rounded-md bg-wash-faint p-4 text-ui/5 font-normal text-pretty transition-opacity duration-[260ms]", frame < NIGHT_HOLDS.length && "opacity-0")}>
        I kept the mug question for you. The product page does not say, and I will not guess about lead.
      </p>
    </BentoSlab>
  )
}

const LEARN_HOLDS = [700, 900, 700, 900]
const RULES = ["Use first names", "Say what happens next"]

function LearnScene() {
  const { ref, frame, done, replay } = useScene(LEARN_HOLDS)
  const edited = frame > 0
  const arrive = (from: number) => cn("transition-[opacity,translate] duration-[260ms] ease-out-soft motion-reduce:translate-y-0", frame < from && "translate-y-2 opacity-0")
  return (
    <BentoSlab ref={ref} onReplay={done ? replay : undefined} replayClassName="right-2 left-auto" className="grid content-center gap-x-10 gap-y-5 p-5 @2xl:p-8 @4xl:grid-cols-2">
      <div className="flex flex-col gap-2">
        <p className="text-caption text-muted-foreground">Dana edited this draft</p>
        <p className="text-title/7 font-normal text-pretty">
          <del className={cn("rounded-xs transition-colors duration-[260ms]", edited ? "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] text-muted-foreground decoration-destructive/70" : "no-underline")}>
            Dear valued customer, we apologize for any inconvenience.
          </del>
          <br />
          <ins className={cn("rounded-xs bg-[color-mix(in_srgb,var(--pt-ok)_14%,var(--card))] no-underline transition-opacity duration-[260ms]", !edited && "opacity-0")}>Hi Tom, that is on us.</ins> Your new handle ships today.
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {RULES.map((rule, index) => (
            <li key={rule} className={cn("flex h-8 items-center gap-1.5 rounded-full bg-wash ps-2.5 pe-3 text-ui font-medium", arrive(index + 2))}>
              <SparklesIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
              {rule}
            </li>
          ))}
        </ul>
      </div>
      <div className={cn("hidden flex-col justify-center gap-2 rounded-lg bg-wash-faint p-5 @4xl:flex", arrive(4))}>
        <p className="text-caption text-muted-foreground">The next draft</p>
        <p className="text-title/7 font-normal text-pretty">Hi Mei, we packed the wrong size. The right one leaves today and arrives on Thursday.</p>
      </div>
    </BentoSlab>
  )
}

const POLICY_SOURCES: Source[] = [
  { url: "https://help.copperpot.example/warranty", title: "Warranty terms", description: "Handles are covered for ten years, including heat damage." },
  { url: "https://help.copperpot.example/parts", title: "Spare parts", description: "Covered parts ship free. Most arrive in two working days." },
]

function PolicyScene() {
  return (
    <BentoSlab className="justify-center gap-4 p-5">
      <p className="text-ui font-medium text-muted-foreground">Is a melted handle covered?</p>
      <p className="text-prose font-normal text-pretty">
        Yes, for ten years. <InlineCitation index={1} source={POLICY_SOURCES[0]} /> A new one ships free and takes about two working days. <InlineCitation index={2} source={POLICY_SOURCES[1]} />
      </p>
      <Sources sources={POLICY_SOURCES} />
    </BentoSlab>
  )
}

const HANDOFF_SUMMARY: HandoffSummary = { text: "Wholesale order for 40 pans, needed by January 12. She has a quote for $31 each and wants to talk about price." }

function HandoffScene() {
  const [state, setState] = React.useState<HandoffState>({ type: "waiting", position: 1, wait: "2 min" })
  return (
    <BentoSlab className="justify-center p-4 @2xl:px-8">
      <HumanHandoff
        side="staff"
        state={state}
        customer={{ name: "Ines Carvalho", role: "Halden Hotels" }}
        reason="Prices above 20 units need a person."
        summary={HANDOFF_SUMMARY}
        tried={["Checked stock: 212 pans in Leeds"]}
        onTake={() => setState({ type: "active", person: { name: "Dana Whitfield" } })}
        onReturn={(note) => setState({ type: "returned", person: { name: "Dana Whitfield" }, note })}
      />
    </BentoSlab>
  )
}

function LanguageScene() {
  const [english, setEnglish] = React.useState(false)
  return (
    <BentoSlab className="justify-center gap-4 p-5">
      <div className="flex flex-col gap-1.5">
        <p className="text-caption text-muted-foreground">Lucía Ferrer</p>
        <p lang={english ? "en" : "es"} className="text-prose font-normal text-pretty">{english ? "Can I swap it for a bigger one?" : "¿Puedo cambiarla por una más grande?"}</p>
      </div>
      <div className="flex flex-col gap-1.5 rounded-lg bg-wash-faint p-4">
        <p className="text-caption text-muted-foreground">Reply</p>
        <p lang={english ? "en" : "es"} className="text-prose font-normal text-pretty">
          {english ? "Of course, Lucía. The 28 cm one costs $9 more. Shall I send it?" : "Claro, Lucía. La de 28 cm cuesta $9 más. ¿Se la envío?"}
        </p>
      </div>
      <Button variant="secondary" size="sm" aria-pressed={english} onClick={() => setEnglish(!english)} className="self-start">
        <LanguagesIcon aria-hidden data-icon="inline-start" />
        {english ? "Show the original" : "Read it in English"}
      </Button>
    </BentoSlab>
  )
}

const REFUNDS = [
  { item: "Chipped mug", amount: 18 },
  { item: "Late delivery", amount: 35 },
  { item: "Broken kettle", amount: 84 },
]

function LimitScene() {
  const id = React.useId()
  const [limit, setLimit] = React.useState(20)
  return (
    <BentoSlab className="justify-center gap-6 p-5">
      <div className="flex flex-col gap-4">
        <p id={id} className="flex flex-col gap-1">
          <span className="text-ui font-medium text-muted-foreground">Refund without asking</span>
          <span className="text-figure font-medium tabular-nums">{limit ? `Up to $${limit}` : "Never"}</span>
        </p>
        <Slider aria-labelledby={id} value={[limit]} onValueChange={(value) => setLimit(Array.isArray(value) ? value[0] : value)} min={0} max={100} step={5} />
      </div>
      <ul className="flex flex-col gap-3">
        {REFUNDS.map(({ item, amount }) => {
          const asks = amount > limit
          return (
            <li key={item} className="flex items-center gap-2.5 text-ui font-medium">
              <StatusIcon status={asks ? "waiting" : "done"} aria-hidden />
              {item}
              <span className="text-muted-foreground tabular-nums">${amount}</span>
              <span className="ms-auto text-ink-64">{asks ? "Asks you" : "Refunds"}</span>
            </li>
          )
        })}
      </ul>
    </BentoSlab>
  )
}

export { LimitScene, NightShiftScene, LearnScene, PolicyScene, HandoffScene, LanguageScene }
