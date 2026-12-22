"use client"

import * as React from "react"
import { CodeBlock } from "@/components/ai/code-block"
import { ReadAloud, type ReadAloudPart } from "@/components/ai/read-aloud"
import { hum } from "@/catalog/read-aloud/voice"

const TEXT = {
  title: "Why the export is slow",
  why: "The export reads one customer at a time and waits for the database after each of them. With 9,000 customers that is 9,000 short waits, and the waiting takes far longer than the reading.",
  fix: "Ask for five hundred customers in one query. The number of waits drops from 9,000 to 18, and the export should finish in seconds.",
  after: "Run it once on a copy of the data. If memory climbs, make the batch smaller before you change anything else.",
}

const CODE = `for (let page = 0; ; page++) {
  const rows = await db.customers.findMany({ skip: page * 500, take: 500 })
  if (rows.length === 0) break
  await writeRows(rows)
}`

const VOICES = [
  { id: "ada", name: "Ada", description: "Calm and low" },
  { id: "noor", name: "Noor", description: "Brighter, a little faster" },
]

function answer(voice: string): ReadAloudPart[] {
  const say = (id: keyof typeof TEXT) => ({ id, text: TEXT[id], audio: hum(TEXT[id], voice === "ada" ? 150 : 210) })
  return [
    { ...say("title"), as: "h3" },
    say("why"),
    say("fix"),
    { id: "code", kind: "code", label: "Code, 5 lines", content: <CodeBlock code={CODE} language="ts" filename="export.ts" /> },
    say("after"),
  ]
}

export default function ReadAloudAnswer() {
  const [voice, setVoice] = React.useState("ada")
  const parts = React.useMemo(() => answer(voice), [voice])
  return (
    <div className="w-full max-w-[600px] rounded-xl bg-card p-5">
      <ReadAloud parts={parts} voices={VOICES} voiceId={voice} onVoiceChange={setVoice} defaultPlace={{ part: "why", word: 21 }} />
    </div>
  )
}
