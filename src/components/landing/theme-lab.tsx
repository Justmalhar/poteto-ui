"use client"

import { useState, type CSSProperties } from "react"
import { Demo } from "@/components/docs/demo"
import { Button } from "@/components/ui/button"
import { RadioGroup } from "@/components/ui/radio-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCopy } from "@/components/ai/message-actions"
import { Radio } from "@base-ui/react/radio"
import { CheckIcon, CopyIcon } from "lucide-react"
import { LiveMount } from "./live-mount"

type Tokens = Record<`--${string}`, string>

const ACCENTS: { name: string; tokens: Tokens }[] = [
  { name: "Ocean", tokens: { "--primary": "#1f5eff", "--primary-foreground": "#ffffff", "--pt-signal": "#3d7bff", "--chart-1": "#3d7bff" } },
  { name: "Meadow", tokens: { "--primary": "#1c8a4b", "--primary-foreground": "#ffffff", "--pt-signal": "#25a05a", "--chart-1": "#2fb568" } },
  { name: "Lantern", tokens: { "--primary": "#ffb51f", "--primary-foreground": "#1d1400", "--pt-signal": "#d98a00", "--chart-1": "#ffb51f" } },
  { name: "Clay", tokens: { "--primary": "#d4532b", "--primary-foreground": "#ffffff", "--pt-signal": "#e2683f", "--chart-1": "#e2683f" } },
  { name: "Berry", tokens: { "--primary": "#c02a6b", "--primary-foreground": "#ffffff", "--pt-signal": "#de4688", "--chart-1": "#de4688" } },
]
// light-dark() follows the page's color-scheme, so one set of values covers both themes.
const SURFACES: { name: string; tokens: Tokens }[] = [
  { name: "Neutral", tokens: {} },
  { name: "Paper", tokens: { "--card": "light-dark(#fffcf5, #211d17)", "--popover": "light-dark(#fffcf5, #2b261e)", "--foreground": "light-dark(#2a2318, #fff8ea)" } },
  { name: "Slate", tokens: { "--card": "light-dark(#f8fafd, #171c26)", "--popover": "light-dark(#f8fafd, #202735)", "--foreground": "light-dark(#141c2b, #eef3ff)" } },
]
const TYPES: { name: string; tokens: Tokens }[] = [
  { name: "Sans", tokens: {} },
  { name: "Serif", tokens: { "--font-inter": "ui-serif, Georgia, serif", "--font-jakarta": "ui-serif, Georgia, serif" } },
  { name: "Mono", tokens: { "--font-inter": "ui-monospace, Menlo, monospace", "--font-jakarta": "ui-monospace, Menlo, monospace" } },
]
const PARTS = [["tool-approval", "composer"], ["chart-answer"]]

function Choice({ label, options, value, onChange }: { label: string; options: { name: string }[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-label font-medium">{label}</span>
      <Tabs value={value} onValueChange={(next) => onChange(String(next))}>
        <TabsList aria-label={label} className="w-full">
          {options.map((option) => <TabsTrigger key={option.name} value={option.name}>{option.name}</TabsTrigger>)}
        </TabsList>
      </Tabs>
    </div>
  )
}

const pick = (list: { name: string; tokens: Tokens }[], name: string) => list.find((entry) => entry.name === name)!.tokens

// Changes the library's own CSS variables on one wrapper. What it prints is what it applied.
export function ThemeLab() {
  const [accent, setAccent] = useState("Ocean")
  const [surface, setSurface] = useState("Neutral")
  const [type, setType] = useState("Sans")
  const { copied, copy } = useCopy()
  const tokens = { ...pick(ACCENTS, accent), ...pick(SURFACES, surface), ...pick(TYPES, type) }
  const css = `:root, .dark {\n${Object.entries(tokens).map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}`

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="flex flex-col gap-7 rounded-xl bg-stage p-5 sm:p-6 [--card:var(--pt-stage)]">
        <div className="flex flex-col gap-2.5">
          <span id="accent-label" className="flex justify-between text-label font-medium">Accent <span className="font-normal text-muted-foreground">{accent}</span></span>
          <RadioGroup aria-labelledby="accent-label" value={accent} onValueChange={(next) => setAccent(String(next))} className="flex gap-2 sm:gap-2.5">
            {ACCENTS.map((entry) => (
              <Radio.Root key={entry.name} value={entry.name} aria-label={entry.name} style={{ background: entry.tokens["--primary"] }} className="press focus-ring size-10 rounded-full ring-foreground ring-offset-3 ring-offset-stage data-checked:ring-2" />
            ))}
          </RadioGroup>
        </div>
        <Choice label="Surface" options={SURFACES} value={surface} onChange={setSurface} />
        <Choice label="Type" options={TYPES} value={type} onChange={setType} />
        <div className="mt-auto flex min-w-0 flex-col gap-3">
          <pre className="no-scrollbar h-40 overflow-auto rounded-lg bg-background p-4 font-mono text-caption/5 text-ink-64 shadow-ring">{css}</pre>
          <Button variant="secondary" onClick={() => copy(css)}>
            {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
            {copied ? "Copied" : "Copy CSS"}
          </Button>
        </div>
      </div>
      <div style={tokens as CSSProperties} className="grid min-w-0 items-center gap-5 rounded-xl bg-stage p-5 font-sans text-foreground md:grid-cols-2 md:p-8">
        {PARTS.map((column) => (
          <div key={column[0]} className="flex min-w-0 flex-col gap-5">
            {column.map((slug) => (
              <LiveMount key={slug} className="flex min-w-0 items-center justify-center">
                <Demo id={`${slug}/${slug}-1`} />
              </LiveMount>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
