"use client"

import * as React from "react"
import { ReadAloud, type ReadAloudPart } from "@/components/ai/read-aloud"
import { hum } from "@/catalog/read-aloud/voice"

const FIRST = "Two of the three suppliers can deliver before the fair."
const SECOND = "Halden is the cheaper one, and it asks for half of the money up front."
const AUDIO = { a: hum(FIRST), b: hum(SECOND) }

export default function ReadAloudTrouble() {
  const [second, setSecond] = React.useState<"failed" | "making" | "ready">("failed")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const parts: ReadAloudPart[] = [
    { id: "a", text: FIRST, audio: AUDIO.a },
    { id: "b", text: SECOND, failed: second === "failed", audio: second === "ready" ? AUDIO.b : undefined },
  ]
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-3">
      <div className="rounded-xl bg-card p-4">
        <ReadAloud
          parts={parts}
          defaultPlace={{ part: "a", word: 7 }}
          onRetry={() => {
            setSecond("making")
            clearTimeout(timer.current)
            timer.current = setTimeout(() => setSecond("ready"), 1200)
          }}
        />
      </div>
      <div className="rounded-xl bg-card p-4">
        <ReadAloud unavailable="No voice speaks Icelandic yet." parts={[{ id: "is", text: "Flugið fer klukkan átta á morgun." }]} />
      </div>
    </div>
  )
}
