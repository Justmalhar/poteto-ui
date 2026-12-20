"use client"

import * as React from "react"
import { PencilIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Message } from "@/components/ai/message"
import { EditMessage } from "@/components/ai/edit-message"
import { BranchSwitcher } from "@/components/ai/branch-switcher"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"

const BRANCHES = [
  { question: "Suggest a name for a budgeting app.", answer: "Ledgerly. Short, friendly, and the domain pattern is easy to remember." },
]

export default function EditMessageInPlace() {
  const [branches, setBranches] = React.useState(BRANCHES)
  const [index, setIndex] = React.useState(0)
  const [editing, setEditing] = React.useState(false)
  const current = branches[index]
  const { text, streaming } = useSimulatedStream(current.answer, { startDelay: 250, interval: 60 })

  const save = (question: string) => {
    const answer = /couple|two|shared/i.test(question)
      ? "Pennypair. It says money and partnership in two quick syllables."
      : `For "${question}", try Tally. It is short, neutral and works as a verb.`
    setBranches((all) => [...all, { question, answer }])
    setIndex(branches.length)
    setEditing(false)
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <div className="group/message flex flex-col items-end gap-1">
        {editing ? (
          <EditMessage defaultValue={current.question} onSave={save} onCancel={() => setEditing(false)} />
        ) : (
          <>
            <Message role="user" key={current.question}>
              {current.question}
            </Message>
            <div className="flex items-center gap-0.5">
              <BranchSwitcher index={index} count={branches.length} onIndexChange={setIndex} />
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Edit message"
                onClick={() => setEditing(true)}
                className="text-ink-3 opacity-0 transition-opacity duration-[160ms] group-hover/message:opacity-100 hover:text-foreground focus-visible:opacity-100 pointer-coarse:opacity-100"
              >
                <PencilIcon aria-hidden />
              </Button>
            </div>
          </>
        )}
      </div>
      <Message role="assistant">
        <StreamingText text={text} streaming={streaming} className="min-h-12" />
      </Message>
    </div>
  )
}
