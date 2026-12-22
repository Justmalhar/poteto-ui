"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { FIGURE, TONE, type Surface } from "@/components/sections/pricing-section-card"
import { API_MODELS, type ApiModel } from "@/components/sections/pricing-section-data"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type UsagePricingProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  models?: ApiModel[]
  defaultModel?: string
  defaultTokens?: number
  inputShare?: number
  surface?: Surface
  cta?: { label: string; href?: string; onClick?: () => void }
  note?: React.ReactNode
}

// The slider runs on a log scale, one decade per quarter, from a million to ten billion tokens.
const MIN_EXP = 6
const DECADES = 4
const toTokens = (step: number) => Number((10 ** (MIN_EXP + (step / 100) * DECADES)).toPrecision(2))
const toStep = (tokens: number) => Math.min(100, Math.round(((Math.log10(Math.max(tokens, 10 ** MIN_EXP)) - MIN_EXP) / DECADES) * 100))

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })
const rate = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 })
const cents = (value: number): Intl.NumberFormatOptions =>
  value < 100
    ? { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }
    : { style: "currency", currency: "USD", maximumFractionDigits: 0 }

function UsagePricing({
  eyebrow = "API pricing",
  title = "Pay per token. Nothing else.",
  description = "Every model is billed by the million tokens it reads and writes. No seats, no minimums, no surprise tiers.",
  models = API_MODELS,
  defaultModel,
  defaultTokens = 120_000_000,
  inputShare = 0.75,
  surface = "background",
  cta = { label: "Get an API key", href: "#" },
  note = "Billed monthly in US dollars. Cached input tokens cost a tenth of the input rate.",
  className,
  ...props
}: UsagePricingProps) {
  const id = React.useId()
  const tokensId = React.useId()
  const [modelId, setModelId] = React.useState(defaultModel ?? models[1]?.id ?? models[0]?.id)
  const [step, setStep] = React.useState(() => toStep(defaultTokens))
  const model = models.find((entry) => entry.id === modelId) ?? models[0]
  const tokens = toTokens(step)
  const inputTokens = tokens * inputShare
  const outputTokens = tokens - inputTokens
  const inputCost = (inputTokens / 1e6) * (model?.input ?? 0)
  const outputCost = (outputTokens / 1e6) * (model?.output ?? 0)
  const total = inputCost + outputCost
  const money = (value: number) => new Intl.NumberFormat("en-US", cents(value)).format(value)

  return (
    <section
      data-slot="usage-pricing"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", surface === "stage" ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />

        {model ? <div className="mt-12 grid w-full max-w-[520px] gap-3 @2xl:max-w-none @2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className={cn("flex flex-col rounded-lg bg-card p-2", TONE[surface].plain)}>
            <p className="px-4 pt-4 pb-2 text-caption text-muted-foreground">Rates per million tokens</p>
            <RadioGroup aria-label="Model" value={model.id} onValueChange={(value) => setModelId(value as string)} className="flex-1 gap-1">
              {models.map((entry) => (
                <label
                  key={entry.id}
                  className="flex flex-1 cursor-pointer items-center gap-4 rounded-md p-4 transition-colors duration-[160ms] hover:bg-wash-faint has-data-checked:bg-wash motion-reduce:transition-none"
                >
                  <RadioGroupItem value={entry.id} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-label font-medium">{entry.name}</span>
                    <span className="text-caption font-normal text-pretty text-muted-foreground">{entry.description}</span>
                  </span>
                  <span className="grid shrink-0 grid-cols-[auto_auto] gap-x-2 gap-y-0.5 text-right text-caption tabular-nums">
                    <span className="text-muted-foreground">In</span>
                    <span className="font-medium">{rate.format(entry.input)}</span>
                    <span className="text-muted-foreground">Out</span>
                    <span className="font-medium">{rate.format(entry.output)}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          </div>

          <div className={cn("flex flex-col gap-8 rounded-lg bg-card p-6", TONE[surface].picked)}>
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-3">
                <span id={tokensId} className="text-label font-medium">
                  Tokens a month
                </span>
                <NumberTicker
                  value={tokens}
                  format={{ notation: "compact", maximumFractionDigits: 1 }}
                  className="text-title font-medium"
                />
              </div>
              <Slider
                // The thumb's value is a step on a log scale, so it announces the token count it stands for.
                aria-labelledby={tokensId}
                getAriaValueText={() => `${compact.format(tokens)} tokens`}
                value={step}
                min={0}
                max={100}
                step={1}
                onValueChange={(value) => setStep(value as number)}
              />
              <div aria-hidden className="flex justify-between text-caption text-muted-foreground">
                <span>1M</span>
                <span>10M</span>
                <span>100M</span>
                <span>1B</span>
                <span>10B</span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-label font-medium text-ink-64">Estimated with {model.name}</span>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <NumberTicker value={total} format={cents(total)} className={FIGURE} />
                <span className="text-ui text-muted-foreground">a month</span>
              </p>
            </div>

            <dl className="flex flex-col gap-2 pt-6 text-ui shadow-[0_-1px_0_var(--border)]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{compact.format(inputTokens)} input tokens</dt>
                <dd className="font-medium tabular-nums">{money(inputCost)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{compact.format(outputTokens)} output tokens</dt>
                <dd className="font-medium tabular-nums">{money(outputCost)}</dd>
              </div>
            </dl>

            <div className="mt-auto flex flex-col gap-3">
              <Button
                size="lg"
                className="w-full"
                onClick={cta.onClick}
                {...(cta.href ? { nativeButton: false, render: <a href={cta.href} /> } : {})}
              >
                {cta.label}
              </Button>
              <p className="text-center text-caption text-muted-foreground">
                Assumes {Math.round(inputShare * 100)}% of tokens are input.
              </p>
            </div>
          </div>
        </div> : <p className="mt-12 text-ui text-muted-foreground">No models available.</p>}

        {note && <p className="mt-8 text-center text-caption text-balance text-muted-foreground">{note}</p>}
      </div>
    </section>
  )
}

export { UsagePricing }
export type { UsagePricingProps }
