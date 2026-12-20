"use client"

import { useRef, useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { MoonIcon, SunIcon } from "lucide-react"
import { Demo } from "@/components/docs/demo"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { LiveMount } from "./live-mount"
import { Reveal } from "./motion"
import { useThemeFlip } from "@/components/docs/use-theme-flip"

const LADDER = [
  { name: "wash-faint", mix: 4, className: "bg-wash-faint" },
  { name: "wash", mix: 6, className: "bg-wash" },
  { name: "track", mix: 8, className: "bg-track" },
  { name: "wash-firm", mix: 10, className: "bg-wash-firm" },
  { name: "wash-on", mix: 12, className: "bg-wash-on" },
  { name: "rule", mix: 16, className: "bg-rule" },
  { name: "ink-36", mix: 36, className: "bg-ink-36" },
  { name: "ink-52", mix: 52, className: "bg-ink-52" },
  { name: "ink-64", mix: 64, className: "bg-ink-64" },
  { name: "ink-76", mix: 76, className: "bg-ink-76" },
]

const SCALE = [
  { name: "display", size: "52", className: "font-display text-display font-semibold", sample: "Aa" },
  { name: "figure", size: "30", className: "text-figure font-medium", sample: "175.6K" },
  { name: "heading", size: "20", className: "text-heading font-medium", sample: "Section heading" },
  { name: "title", size: "16", className: "text-title font-medium", sample: "Card title" },
  { name: "prose", size: "15", className: "text-prose font-normal", sample: "Assistant reply text" },
  { name: "ui", size: "13", className: "text-ui font-medium", sample: "Chip and menu label" },
  { name: "caption", size: "12", className: "text-caption font-medium", sample: "Timestamp under a message" },
]

const subscribe = () => () => {}

// A white slab in a stage well. The well's 28px corner minus its 8px padding gives the slab's 20 (DESIGN.md 4.3).
function Panel({ title, note, children, className }: { title: string; note: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl bg-stage p-2", className)}>
      <div className="flex h-full flex-col gap-6 rounded-lg bg-card p-5 md:p-6">
        <div className="flex flex-col gap-1">
          <h3 className="text-title font-medium">{title}</h3>
          <p className="text-ui font-normal text-muted-foreground">{note}</p>
        </div>
        {children}
      </div>
    </div>
  )
}

export function DesignSystem() {
  const { resolvedTheme } = useTheme()
  const flip = useThemeFlip()
  const switchRef = useRef<HTMLDivElement>(null)
  // The stored theme is only known in the browser; the server and the first client render both say light.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)
  const mode = mounted && resolvedTheme === "dark" ? "dark" : "light"

  const setMode = (next: string) => {
    if (next === mode) return
    const box = switchRef.current?.getBoundingClientRect()
    flip(box ? { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 } : undefined)
  }

  return (
    <div className="flex flex-col gap-4">
      <Reveal className="mb-6 flex justify-center">
        <div ref={switchRef}>
          <Tabs value={mode} onValueChange={(value) => setMode(String(value))}>
            <TabsList aria-label="Colour mode">
              <TabsTrigger value="light">
                <SunIcon /> Light
              </TabsTrigger>
              <TabsTrigger value="dark">
                <MoonIcon /> Dark
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Reveal>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="The wash ladder" note="Ink mixed into the slab, from 4% to 76%. The only greys a component uses.">
          <ul className="grid grid-cols-5 gap-x-2 gap-y-5">
            {LADDER.map((step) => (
              <li key={step.name} className="flex min-w-0 flex-col gap-2">
                <span aria-hidden className={cn("h-14 rounded-sm md:h-16", step.className)} />
                <span className="flex flex-col">
                  <span className="truncate font-mono text-meta text-foreground">{step.name}</span>
                  <span className="font-mono text-meta text-muted-foreground">{step.mix}%</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="The type scale" note="Two weights for UI, 400 and 500. Display alone is 600.">
          <ul className="flex flex-col gap-3">
            {SCALE.map((step) => (
              <li key={step.name} className="flex min-w-0 items-baseline justify-between gap-4">
                <span className={cn("min-w-0 truncate", step.className)}>{step.sample}</span>
                <span className="shrink-0 font-mono text-caption text-muted-foreground">
                  {step.name} {step.size}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Reveal>
        <LiveMount margin="200px 0px" className="@container flex min-h-[420px] items-center justify-center rounded-[36px] bg-stage px-4 py-10 md:px-12 md:py-14">
          <div className="flex w-full flex-col items-center gap-6">
            <div className="flex flex-col items-center gap-1 text-center">
              <h3 className="text-title font-medium">Six curves</h3>
              <p className="text-ui font-normal text-muted-foreground">Press Play to race them. Nothing outlasts 820ms.</p>
            </div>
            <div className="flex w-full justify-center">
              <Demo id="motion/motion-1" />
            </div>
          </div>
        </LiveMount>
      </Reveal>
    </div>
  )
}
