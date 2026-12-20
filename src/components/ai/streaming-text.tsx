"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type SimulatedStreamOptions = {
  wordsPerTick?: number
  interval?: number
  startDelay?: number
  loop?: boolean
  loopDelay?: number
}

// Replays a fixed string as if it were arriving from a model, a few words per tick.
function useSimulatedStream(
  full: string,
  { wordsPerTick = 2, interval = 70, startDelay = 400, loop = false, loopDelay = 2400 }: SimulatedStreamOptions = {}
) {
  const tokens = React.useMemo(() => full.match(/\S+\s*|\s+/g) ?? [], [full])
  const [run, setRun] = React.useState(0)
  // Progress remembers which stream it belongs to, so new text or a replay reads as zero.
  const [progress, setProgress] = React.useState({ tokens, run, count: 0 })
  const count = progress.tokens === tokens && progress.run === run ? progress.count : 0

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let shown = 0
    const tick = () => {
      shown = Math.min(tokens.length, shown + wordsPerTick + (shown % 3 === 0 ? 1 : 0))
      setProgress({ tokens, run, count: shown })
      if (shown < tokens.length) timer = setTimeout(tick, interval)
      else if (loop) timer = setTimeout(() => setRun((r) => r + 1), loopDelay)
    }
    timer = setTimeout(tick, startDelay)
    return () => clearTimeout(timer)
  }, [tokens, wordsPerTick, interval, startDelay, loop, loopDelay, run])

  return {
    text: tokens.slice(0, count).join(""),
    streaming: count > 0 && count < tokens.length,
    done: count >= tokens.length,
    replay: () => setRun((r) => r + 1),
  }
}

function StreamingCaret({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="streaming-caret"
      aria-hidden
      className={cn(
        "ml-0.5 inline-block h-[1em] w-0.5 translate-y-[0.15em] animate-blink rounded-dot bg-foreground motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
}

// Each append becomes its own span so only the new chunk fades in.
function useChunks(text: string) {
  const [state, setState] = React.useState<{ text: string; starts: number[] }>({ text: "", starts: [] })
  let next = state
  if (!text.startsWith(next.text)) next = { text: "", starts: [] }
  if (text.length > next.text.length) next = { text, starts: [...next.starts, next.text.length] }
  if (next !== state) setState(next)
  return next.starts.map((start, i) => ({ start, value: text.slice(start, next.starts[i + 1] ?? text.length) }))
}

type StreamingTextProps = React.ComponentProps<"div"> & {
  text: string
  streaming?: boolean
  caret?: boolean
}

function StreamingText({ text, streaming = false, caret = true, className, ...props }: StreamingTextProps) {
  const chunks = useChunks(text)
  return (
    <div
      data-slot="streaming-text"
      data-streaming={streaming || undefined}
      aria-live="polite"
      aria-busy={streaming}
      className={cn("text-prose font-normal whitespace-pre-wrap text-foreground", className)}
      {...props}
    >
      {chunks.map((chunk) => (
        <span
          key={chunk.start}
          className="animate-in fade-in duration-[160ms] ease-[ease] motion-reduce:animate-none"
        >
          {chunk.value}
        </span>
      ))}
      {streaming && caret && <StreamingCaret />}
    </div>
  )
}

export { StreamingText, StreamingCaret, useSimulatedStream }
export type { StreamingTextProps, SimulatedStreamOptions }
