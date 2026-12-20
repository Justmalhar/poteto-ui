"use client"

import * as React from "react"
import { ArrowUpIcon, SearchIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { RetrievalChunks } from "@/components/ai/retrieval-chunks"
import { StreamingText, useSimulatedStream } from "@/components/ai/streaming-text"
import { DashboardPanel } from "@/components/templates/usage-dashboard-shell"
import { answerFor, retrieve } from "@/components/templates/knowledge-base-data"

const EXAMPLES = ["How long do refunds take?", "Is there a HIPAA agreement?", "Where can data be stored?"]

function AnswerPreview({ text }: { text: string }) {
  const stream = useSimulatedStream(text, { startDelay: 260, interval: 45 })
  return (
    <div className="flex flex-col gap-1.5 rounded-md bg-wash-faint p-3">
      <span className="text-caption text-muted-foreground">Answer preview</span>
      <StreamingText text={stream.text} streaming={!stream.done} className="min-h-12 text-ui/5" />
    </div>
  )
}

function RetrievalTestPanel({ defaultQuery = EXAMPLES[0] }: { defaultQuery?: string }) {
  const [draft, setDraft] = React.useState(defaultQuery)
  const [asked, setAsked] = React.useState({ query: defaultQuery, n: 0 })
  const chunks = React.useMemo(() => retrieve(asked.query), [asked.query])
  const ask = (query: string) => {
    if (!query.trim()) return
    setDraft(query)
    setAsked((a) => ({ query, n: a.n + 1 }))
  }

  return (
    <DashboardPanel title="Retrieval test" description="Ask what a user would ask and see which chunks come back">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          ask(draft)
        }}
      >
        <InputGroup className="h-9">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask a question" aria-label="Test query" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" size="icon-xs" variant="default" aria-label="Run retrieval" disabled={!draft.trim()}>
              <ArrowUpIcon aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            className="press h-7 rounded-full bg-wash px-3 text-caption font-medium text-muted-foreground outline-none transition-colors duration-[160ms] hover:bg-wash-firm hover:text-foreground focus-visible:shadow-focus motion-reduce:transition-none"
          >
            {q}
          </button>
        ))}
      </div>
      {chunks.length > 0 ? (
        <RetrievalChunks key={`c${asked.n}`} chunks={chunks} defaultOpen />
      ) : (
        <p className="text-ui text-muted-foreground">No chunks scored above zero for this query.</p>
      )}
      <AnswerPreview key={asked.n} text={answerFor(asked.query, chunks)} />
    </DashboardPanel>
  )
}

export { RetrievalTestPanel }
