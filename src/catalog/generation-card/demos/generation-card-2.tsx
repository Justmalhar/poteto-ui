"use client"

import * as React from "react"
import { GenerationCard } from "@/components/ai/generation-card"
import { Slider } from "@/components/ui/slider"

const HARBOR = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 330" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ff"/><stop offset="1" stop-color="#e9f4ff"/></linearGradient>
<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d7bff"/><stop offset="1" stop-color="#14306e"/></linearGradient></defs>
<rect width="270" height="330" fill="url(#s)"/><circle cx="64" cy="70" r="26" fill="#fff"/>
<path d="M150 210V120l12-14 12 14v90Z" fill="#fff"/><path d="M150 140h24v14h-24zm0 30h24v14h-24z" fill="#e5484d"/>
<rect y="206" width="270" height="124" fill="url(#w)"/><path d="M40 250h60l-8 12H48Zm120 26h70l-10 12h-50Z" fill="#fff" opacity=".9"/>
<path d="M70 250v-34l22 34Zm120 26v-40l26 40Z" fill="#ff7a1a"/></svg>`)}`

export default function GenerationCardControlled() {
  const [progress, setProgress] = React.useState(0.42)
  return (
    <div className="flex w-[270px] max-w-full flex-col items-center gap-5">
      <GenerationCard src={HARBOR} alt="A red and white lighthouse over a blue harbor" progress={progress} onGenerate={() => setProgress(0)} />
      <div className="flex w-full items-center gap-3 rounded-full bg-card py-2 pr-4 pl-4">
        <Slider value={[progress * 100]} onValueChange={(v) => setProgress((Array.isArray(v) ? v[0] : v) / 100)} aria-label="Progress" className="flex-1" />
        <span className="w-9 text-right text-ui text-muted-foreground tabular-nums">{Math.round(progress * 100)}%</span>
      </div>
    </div>
  )
}
