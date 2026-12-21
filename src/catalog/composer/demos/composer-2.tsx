"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"

export default function ComposerStreaming() {
  const [reply, setReply] = React.useState<"idle" | "streaming" | "finished" | "stopped">("idle")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const stop = () => {
    clearTimeout(timer.current)
    setReply("stopped")
  }

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <Composer
        defaultValue="Summarize the attached quarterly report in five bullets"
        status={reply === "streaming" ? "streaming" : "idle"}
        onSubmit={() => {
          setReply("streaming")
          timer.current = setTimeout(() => setReply("finished"), 4000)
        }}
        onStop={stop}
      />
      <p className="px-3 text-caption text-muted-foreground" aria-live="polite">
        {{
          idle: "Press Enter to send.",
          streaming: "Generating. Press Escape or the stop button to cancel.",
          finished: "Reply finished. Type again to send.",
          stopped: "Reply stopped. Type again to send.",
        }[reply]}
      </p>
    </div>
  )
}
