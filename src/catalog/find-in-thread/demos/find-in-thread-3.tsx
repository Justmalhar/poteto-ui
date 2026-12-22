"use client"

import * as React from "react"
import { PlayIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FindInThread } from "@/components/ai/find-in-thread"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { useSimulatedStream } from "@/components/ai/streaming-text"
import { Thread, ThreadItem } from "@/components/ai/thread"

const REPLY = `The oat loaf needs three changes at this altitude.

**Water.** Oat flour dries out faster up here. Add 30 g of water for every 500 g of flour.

**Yeast.** Dough rises sooner in thin air. Use a quarter less yeast, and stop when the dough has grown by half.

**Oven.** Bake at 230 °C for the first ten minutes, then 210 °C. The oat crust sets early and keeps the dough from sinking.

Toast the oat flakes before you fold them in. They hold their bite and the dough stays easier to shape.`

export default function FindWhileStreaming() {
  const frame = React.useRef<HTMLDivElement>(null)
  const { text, streaming, done, replay } = useSimulatedStream(REPLY, { interval: 90 })
  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-3">
      <div ref={frame} className="relative h-[420px] w-full overflow-hidden rounded-xl bg-card shadow-ring">
        <Thread streaming={streaming} contentClassName="pt-16">
          <ThreadItem messageId="q">
            <Message role="user" animate={false}>I moved to 2,400 m and my oat loaf sinks. What should I change in the dough?</Message>
          </ThreadItem>
          <ThreadItem messageId="a">
            <Message role="assistant">
              <MarkdownText text={text} streaming={!done} />
            </Message>
          </ThreadItem>
        </Thread>
        <FindInThread container={frame} defaultOpen defaultQuery="dough" />
      </div>
      <Button variant="outline" size="sm" disabled={!done} onClick={replay}>
        <PlayIcon aria-hidden data-icon="inline-start" />
        Play again
      </Button>
    </div>
  )
}
