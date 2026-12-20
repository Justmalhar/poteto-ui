"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ContextRing } from "@/components/ai/context-meter"

const STEPS = [42.1, 124.6, 168.0, 193.4]

export default function ContextMeterRing() {
  const [step, setStep] = React.useState(1)
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <Composer
        placeholder="Each send fills the ring"
        tools={<ContextRing used={STEPS[step]} showPercent />}
        onSubmit={() => setStep((s) => (s + 1) % STEPS.length)}
        defaultValue="Keep going with the refactor"
      />
      <div className="flex justify-center gap-4 text-caption text-muted-foreground">
        {STEPS.map((k, i) => (
          <span key={k} className={i === step ? "text-foreground" : undefined}>
            {Math.round((k / 200) * 100)}%
          </span>
        ))}
      </div>
    </div>
  )
}
