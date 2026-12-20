"use client"

import * as React from "react"
import { Composer, type ComposerStatus } from "@/components/ai/composer"

export default function ComposerStreaming() {
  const [status, setStatus] = React.useState<ComposerStatus>("idle")
  const [last, setLast] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const stop = () => {
    clearTimeout(timer.current)
    setStatus("idle")
  }

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <Composer
        defaultValue="Summarize the attached quarterly report in five bullets"
        status={status}
        onSubmit={(value) => {
          setLast(value)
          setStatus("streaming")
          timer.current = setTimeout(() => setStatus("idle"), 4000)
        }}
        onStop={stop}
      />
      <p className="px-3 text-caption text-muted-foreground" aria-live="polite">
        {status === "streaming" ? "Generating. Press Escape or the stop button to cancel." : last ? "Reply finished. Type again to send." : "Press Enter to send."}
      </p>
    </div>
  )
}
