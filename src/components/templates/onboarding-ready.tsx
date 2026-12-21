"use client"

import * as React from "react"
import { PotetoMark } from "@/components/templates/poteto-mark"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ai/empty-state"
import { Thread } from "@/components/ai/thread"
import { ChatComposer, MODELS, modelName, useComposerFiles } from "@/components/templates/chat-composer"
import { ChatTurns } from "@/components/templates/chat-turns"
import { useScriptedChat } from "@/components/templates/use-scripted-chat"

/** Where onboarding lands: the real chat, greeting the user with suggestions from what they picked. */
function OnboardingReady({ suggestions, onRestart }: { suggestions: string[]; onRestart: () => void }) {
  const [model, setModel] = React.useState(MODELS[0].id)
  const chat = useScriptedChat({ model: modelName(model) })
  const files = useComposerFiles(() => {})
  const empty = chat.turns.length === 0 && !chat.thinking

  const composer = (
    <ChatComposer
      stacked={empty}
      model={model}
      onModelChange={setModel}
      usedK={chat.usedK}
      busy={chat.busy}
      files={files}
      onSubmit={chat.send}
      onStop={chat.stop}
      placeholder={empty ? "Ask anything" : "Ask a follow-up"}
      autoFocus
    />
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 px-3">
        <span className="truncate text-label font-medium text-foreground">Poteto</span>
        <Button variant="ghost" size="sm" onClick={onRestart} className="text-ink-64 hover:text-foreground">
          <RotateCcwIcon aria-hidden data-icon="inline-start" />
          Replay setup
        </Button>
      </header>
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col justify-center-safe overflow-y-auto pt-4 pb-12">
          <EmptyState
            artwork={<PotetoMark className="size-12 text-signal" />}
            greeting="You're all set."
            description="Ask anything to start. Your picks shape the suggestions below."
            suggestions={suggestions}
            onSubmit={(text) => chat.send(text, files.take())}
            composer={composer}
          />
        </div>
      ) : (
        <Thread streaming={chat.busy} footer={composer} className="min-h-0 flex-1">
          <ChatTurns
            turns={chat.turns}
            thinking={chat.thinking}
            onResume={chat.resume}
            onRegenerate={chat.regenerate}
            onSelectVersion={chat.selectVersion}
          />
        </Thread>
      )}
    </div>
  )
}

export { OnboardingReady }
