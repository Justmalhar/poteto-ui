"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProviderIcon } from "@/components/ai/icons"
import { ResponseCompare, type CompareResponse } from "@/components/ai/response-compare"

const RUNS = [
  { id: "claude", name: "Claude Sonnet", provider: "claude", delay: 9, pace: 1, cost: 0.012, text: "Start with the **night train to Vienna**. You wake up in the city, save a hotel night and skip the airport.\n\nBook the four berth cabin. The two berth one sells out in October and costs twice as much." },
  { id: "gemini", name: "Gemini Pro", provider: "gemini", delay: 4, pace: 2, cost: 0.006, text: "Fly on Friday evening and take the train back.\n\nThe flight is 95 minutes and the late one is cheap. On Sunday the day train gives you the Alps in daylight, which is the best part of the route." },
] as const

const TICK = 80

export default function CompareLive() {
  const [tick, setTick] = React.useState(0)
  const [stopped, setStopped] = React.useState<Record<string, number>>({})
  const [selected, setSelected] = React.useState<string | null>(null)

  const responses = RUNS.map(({ id, name, provider, delay, pace, cost, text }): CompareResponse => {
    const words = text.split(/(?<=\s)/)
    const at = Math.max(0, ((stopped[id] ?? tick) - delay) * pace)
    const status = id in stopped ? "stopped" : at === 0 ? "waiting" : at < words.length ? "streaming" : "done"
    const finish = delay + Math.ceil(words.length / pace)
    return { id, name, icon: <ProviderIcon provider={provider} size={18} />, status, text: words.slice(0, at).join(""), ...(status === "done" && { seconds: (finish * TICK) / 1000, cost }) }
  })
  const running = responses.some(({ status }) => status === "waiting" || status === "streaming")

  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setTick((now) => now + 1), TICK)
    return () => clearTimeout(timer)
  }, [running, tick])

  return (
    <div className="flex w-full max-w-[640px] flex-col items-center gap-3">
      <div className="w-full rounded-xl bg-card p-4">
        <ResponseCompare
          responses={responses}
          selectedId={selected}
          onSelect={setSelected}
          onStop={(id) => setStopped((all) => ({ ...all, [id]: tick }))}
          onRetry={() => {
            setStopped({})
            setTick(0)
          }}
        />
      </div>
      <Button
        variant="outline"
        size="sm"
        disabled={running}
        onClick={() => {
          setSelected(null)
          setStopped({})
          setTick(0)
        }}
      >
        <PlayIcon aria-hidden data-icon="inline-start" />
        Play again
      </Button>
    </div>
  )
}
