"use client"

import * as React from "react"
import { Message } from "@/components/ai/message"
import { EditMessage } from "@/components/ai/edit-message"

const ORIGINAL = "Summarize the attached contract in 5 bullet points for a non-lawyer."

export default function EditMessageOpen() {
  const [value, setValue] = React.useState<string | null>(null)
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      {value === null ? (
        <EditMessage
          key={run}
          autoFocus={false}
          defaultValue={ORIGINAL}
          onSave={setValue}
          onCancel={() => setRun((r) => r + 1)}
        />
      ) : (
        <>
          <Message role="user">{value}</Message>
          <button
            type="button"
            onClick={() => setValue(null)}
            className="self-end rounded-full px-2 text-caption font-medium text-muted-foreground outline-none transition-colors duration-[160ms] hover:text-foreground focus-visible:shadow-focus"
          >
            Edit again
          </button>
        </>
      )}
    </div>
  )
}
