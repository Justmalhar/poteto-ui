"use client"

import * as React from "react"
import { SparklesIcon } from "lucide-react"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"
import { Suggestions } from "@/components/ai/suggestions"
import type { Interest } from "@/components/templates/onboarding-data"
import { StepHeading } from "@/components/templates/onboarding-steps"

function Reply({ text, stopped, onDone }: { text: string; stopped: boolean; onDone: () => void }) {
  const stream = useSimulatedStream(text, { startDelay: 900, interval: 60 })
  // Stop freezes the reply at the words it reached.
  const [frozen, setFrozen] = React.useState<string | null>(null)
  if (stopped && frozen === null) setFrozen(stream.text)
  const done = React.useEffectEvent(onDone)
  React.useEffect(() => {
    if (stream.done) done()
  }, [stream.done])
  const shown = frozen ?? stream.text
  if (frozen === "") return <p className="text-ui text-muted-foreground">Stopped</p>
  if (!shown) return <AgentThinking label="Thinking" />
  return <StreamingText text={shown} streaming={frozen === null && stream.streaming} />
}

/** A one-turn chat with a prompt picked from the user's interests, so the first reply they see is about them. */
function TryStep({ interest, onReplied }: { interest: Interest; onReplied: () => void }) {
  const [sent, setSent] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [stopped, setStopped] = React.useState(false)
  const send = (text: string) => {
    if (sent || !text.trim()) return
    setSent(text.trim())
    setBusy(true)
  }
  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="Try it" description="Send the suggestion, or write your own. This chat is just for practice." />
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4 rounded-xl bg-card p-3 shadow-ring @md:p-4">
        <div className="flex min-h-36 flex-col gap-4 px-1 pt-1">
          {sent ? (
            <>
              <Message role="user">{sent}</Message>
              <Message role="assistant">
                <Reply
                  text={interest.reply}
                  stopped={stopped}
                  onDone={() => {
                    setBusy(false)
                    onReplied()
                  }}
                />
              </Message>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-start justify-center gap-3">
              <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
                <SparklesIcon aria-hidden className="size-3.5 text-ink-3" />
                Suggested for {interest.label.toLowerCase()}
              </span>
              <Suggestions items={[interest.prompt]} onSelect={send} />
            </div>
          )}
        </div>
        <Composer
          onSubmit={send}
          status={busy ? "streaming" : "idle"}
          onStop={() => {
            setStopped(true)
            setBusy(false)
            onReplied()
          }}
          disabled={!!sent && !busy}
          placeholder={sent ? "That's it for practice" : "Ask anything"}
        />
      </div>
    </div>
  )
}

export { TryStep }
