"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { GenerationCard } from "@/components/ai/generation-card"

const ORCHARD = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 330" preserveAspectRatio="xMidYMid slice">
<rect width="270" height="330" fill="#fff1d6"/><circle cx="210" cy="64" r="30" fill="#ffbe1a"/>
<path d="M0 200q135-60 270 0v130H0Z" fill="#34c759"/><path d="M0 246q135-40 270 0v84H0Z" fill="#1f9d55"/>
<g fill="#7a4a2a"><rect x="58" y="160" width="8" height="46"/><rect x="132" y="150" width="8" height="50"/><rect x="204" y="166" width="8" height="40"/></g>
<g fill="#1f7a43"><circle cx="62" cy="150" r="26"/><circle cx="136" cy="138" r="30"/><circle cx="208" cy="156" r="24"/></g>
<g fill="#e5484d"><circle cx="54" cy="146" r="4"/><circle cx="72" cy="158" r="4"/><circle cx="126" cy="132" r="4"/><circle cx="148" cy="148" r="4"/><circle cx="200" cy="150" r="4"/><circle cx="216" cy="162" r="4"/></g></svg>`)}`

export default function GenerationCardInThread() {
  const [done, setDone] = React.useState(false)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5">
      <Message role="user" animate={false}>
        Paint a small apple orchard on a warm afternoon, flat and simple.
      </Message>
      <Message role="assistant">
        <div className="flex flex-col gap-3">
          <p className="text-prose">{done ? "Here is your orchard. Press it again for another take." : "Press Generate when you are ready."}</p>
          <GenerationCard src={ORCHARD} alt="A flat painting of three apple trees on green hills" duration={4} onGenerate={() => setDone(false)} onComplete={() => setDone(true)} className="h-[240px] w-[240px]" />
        </div>
      </Message>
    </div>
  )
}
