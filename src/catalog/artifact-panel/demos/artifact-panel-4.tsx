"use client"

import * as React from "react"
import { ArtifactCard, ArtifactPanel, type ArtifactState, type ArtifactVersion } from "@/components/ai/artifact-panel"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { useSimulatedStream } from "@/components/ai/streaming-text"

const LETTER = `Hi Marc,

Thank you for the samples. The oak finish is the one we want, in the **matte** version.

Two things before we order:

1. Can the shelves be 32 cm deep instead of 30?
2. Would delivery in the week of 6 July work for you?

We need nine shelves in total. If both work, please send the final quote and we will sign it the same day.

Kind regards,
Lena Fischer`

const VERSIONS: ArtifactVersion[] = [{ id: "1", by: "agent", note: "First draft", time: "now" }]

const focusOnOpen = (panel: HTMLElement | null) => panel?.focus()

export default function ArtifactPanelNarrow() {
  const [open, setOpen] = React.useState(false)
  const { text, streaming } = useSimulatedStream(LETTER, { wordsPerTick: 1, interval: 70 })
  const state: ArtifactState = { type: streaming ? "writing" : "saved" }
  const card = React.useRef<HTMLButtonElement>(null)
  return (
    <div className="flex h-[500px] w-full max-w-[340px] flex-col">
      {open ? (
        <ArtifactPanel
          ref={focusOnOpen}
          title="Reply to Marc Dubois"
          state={state}
          versions={VERSIONS}
          version="1"
          onVersionChange={() => {}}
          source={LETTER}
          onClose={() => {
            setOpen(false)
            requestAnimationFrame(() => card.current?.focus())
          }}
        >
          <MarkdownText text={text} streaming={streaming} />
        </ArtifactPanel>
      ) : (
        <div className="flex flex-1 flex-col gap-6 rounded-lg bg-card p-4 shadow-ring">
          <Message role="user">Write back to Marc. Oak, matte, and ask for deeper shelves.</Message>
          <Message role="assistant">
            <div className="flex flex-col gap-3 p-px">
              <p>Here is a reply you can send. It also asks about delivery in July.</p>
              <ArtifactCard ref={card} title="Reply to Marc Dubois" state={state} versions={VERSIONS} onClick={() => setOpen(true)} />
            </div>
          </Message>
        </div>
      )}
    </div>
  )
}
