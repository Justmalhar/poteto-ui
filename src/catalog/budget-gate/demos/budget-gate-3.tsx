"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { BudgetGate, type BudgetState } from "@/components/ai/budget-gate"
import { Button } from "@/components/ui/button"

const FILES = 40
const RATE = { high: 0.12, low: 0.03 }

export default function BudgetGateLive() {
  const [done, setDone] = React.useState(10)
  const [spent, setSpent] = React.useState(1.2)
  const [limit, setLimit] = React.useState(3)
  const [cheap, setCheap] = React.useState(false)
  const [type, setType] = React.useState<BudgetState["type"]>("running")
  const [note, setNote] = React.useState<string>()
  const rate = cheap ? RATE.low : RATE.high
  const left = FILES - done

  React.useEffect(() => {
    if (type !== "running") return
    const timer = setTimeout(() => {
      if (done >= FILES) return setType("finished")
      if (spent + rate > limit + 0.001) return setType("paused")
      setDone(done + 1)
      setSpent(spent + rate)
    }, 450)
    return () => clearTimeout(timer)
  }, [type, done, spent, limit, rate])

  const reset = () => {
    setDone(10)
    setSpent(1.2)
    setLimit(3)
    setCheap(false)
    setNote(undefined)
    setType("running")
  }

  return (
    <div className="flex min-h-[330px] w-full max-w-[420px] flex-col gap-3">
      <BudgetGate
        state={{ type }}
        spent={spent}
        limit={limit}
        toFinish={[left * rate * 0.9, left * rate * 1.2]}
        progress={`${done} of ${FILES} files translated`}
        raiseTo={[5]}
        cheaper={cheap ? undefined : { model: "Gemini Flash", toFinish: [left * RATE.low * 0.9, left * RATE.low * 1.2], tradeoff: "Expect more edits by hand." }}
        keeps={`${done} translated files`}
        note={note}
        onDecide={(decision) => {
          if (decision.type === "stop") return setType("stopped")
          if (decision.type === "raise") {
            setLimit(decision.limit)
            setNote("You raised the limit from $3.00")
          } else {
            setCheap(true)
            setLimit(spent + left * RATE.low * 1.2)
            setNote("Gemini Flash finishes the rest")
          }
          setType("running")
        }}
      />
      {(type === "finished" || type === "stopped") && (
        <Button variant="outline" size="sm" className="self-center" onClick={reset}>
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Replay
        </Button>
      )}
    </div>
  )
}
