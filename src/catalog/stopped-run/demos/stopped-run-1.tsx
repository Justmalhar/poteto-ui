"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { StoppedRun } from "@/components/ai/stopped-run"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const REPLY =
  "Here is a packing list for three days of hiking in the Dolomites. Bring layers first: a merino base, a light fleece and a waterproof shell, since afternoon storms roll in fast above 2,000 meters. For the trail itself pack two liters of water, salty snacks, a paper map of the Alta Via 1 and a headlamp. Book the rifugi ahead; most fill up by early July."
const CUT = 30

export default function StoppedRunContinue() {
  const tokens = REPLY.split(" ")
  const [resumed, setResumed] = React.useState(false)
  const first = useSimulatedStream(tokens.slice(0, CUT).join(" "), { interval: 60 })
  const rest = useSimulatedStream(resumed ? " " + tokens.slice(CUT).join(" ") : "", { startDelay: 150, interval: 60 })

  React.useEffect(() => {
    if (!resumed || !rest.done || !rest.text) return
    const timer = setTimeout(() => {
      setResumed(false)
      first.replay()
    }, 3000)
    return () => clearTimeout(timer)
  }, [resumed, rest.done, rest.text, first])

  const text = first.text + (resumed ? rest.text : "")
  const stopped = first.done && !resumed
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user" animate={false}>What should I pack for a 3 day hike in the Dolomites?</Message>
      <Message role="assistant">
        {stopped ? (
          <StoppedRun onContinue={() => setResumed(true)}>
            <StreamingText text={text} />
          </StoppedRun>
        ) : (
          <StreamingText text={text} streaming={first.streaming || rest.streaming} />
        )}
      </Message>
    </div>
  )
}
