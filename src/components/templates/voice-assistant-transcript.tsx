"use client"

import * as React from "react"
import { AgentThinking } from "@/components/ai/agent-thinking"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { StreamingText } from "@/components/ai/streaming-text"
import { Thread, ThreadItem } from "@/components/ai/thread"
import { lineText, type Line, type VoicePhase } from "@/components/templates/use-voice-session"

const live = (line: Line) => line.shown < line.words.length

/** The current exchange as captions: the user's words as they are heard, the reply streaming under them. */
function VoiceCaptions({ lines }: { lines: Line[] }) {
  const userAt = lines.findLastIndex((line) => line.role === "user")
  const shown = userAt < 0 ? [] : lines.slice(userAt, userAt + 2)
  return (
    <div className="flex max-h-full w-full flex-col-reverse overflow-y-auto [mask-image:linear-gradient(to_bottom,transparent,black_16px)]">
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-3 px-5 pt-4 text-center">
        {shown.map((line) =>
          line.role === "user" ? (
            <StreamingText key={line.id} text={lineText(line)} streaming={live(line)} caret={false} className="text-title text-muted-foreground" />
          ) : (
            <StreamingText key={line.id} text={lineText(line)} streaming={live(line)} className="text-pretty" />
          )
        )}
      </div>
    </div>
  )
}

type VoiceThreadProps = {
  lines: Line[]
  phase: VoicePhase
  onSend: (text: string) => void
  onStop: () => void
  onVoice: () => void
}

/** The same call as a normal thread, for reading back or typing instead of talking. */
function VoiceThread({ lines, phase, onSend, onStop, onVoice }: VoiceThreadProps) {
  const busy = phase === "thinking" || phase === "speaking" || phase === "listening"
  return (
    <Thread
      streaming={busy}
      className="min-h-0 flex-1"
      footer={
        <Composer
          status={busy ? "streaming" : "idle"}
          onSubmit={onSend}
          onStop={onStop}
          onMic={onVoice}
          placeholder="Type instead of talking"
        />
      }
    >
      {lines.length === 0 && phase !== "thinking" && (
        <p className="py-10 text-center text-prose text-muted-foreground">Nothing said yet. Type below or switch back to voice.</p>
      )}
      {lines.map((line) => (
        <ThreadItem key={line.id} messageId={line.id}>
          {line.role === "user" ? (
            <Message role="user">{lineText(line)}</Message>
          ) : (
            <Message role="assistant">
              <StreamingText text={lineText(line)} streaming={live(line)} />
            </Message>
          )}
        </ThreadItem>
      ))}
      {phase === "thinking" && (
        <ThreadItem messageId="thinking">
          <AgentThinking label="Thinking" />
        </ThreadItem>
      )}
    </Thread>
  )
}

export { VoiceCaptions, VoiceThread }
