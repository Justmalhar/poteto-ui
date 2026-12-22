"use client"

import * as React from "react"
import { ArtifactPanel, ArtifactPart, type ArtifactState, type ArtifactVersion } from "@/components/ai/artifact-panel"
import { Textarea } from "@/components/ui/textarea"

const YOURS = "We answer every report within one working day, weekends included for outages."
const AGENTS = "We answer outage reports within 2 hours, day or night. Everything else gets an answer within one working day."

const START: ArtifactVersion[] = [
  { id: "a", by: "agent", note: "First draft", time: "Mon 14:20" },
  { id: "b", by: "you", note: "Cut the legal part", time: "Mon 14:41" },
  { id: "c", by: "agent", note: "Split outages from other reports", time: "just now" },
]

export default function ArtifactPanelConflict() {
  const [versions, setVersions] = React.useState(START)
  const [version, setVersion] = React.useState("c")
  const [state, setState] = React.useState<ArtifactState>({ type: "conflict", clashes: [{ id: "times", part: "Response times", yours: YOURS, agents: AGENTS }], merged: 2 })
  const [times, setTimes] = React.useState(YOURS)
  const settled = state.type !== "conflict"
  const latest = version === versions.at(-1)?.id
  return (
    <div className="h-[600px] w-full max-w-[720px]">
      <ArtifactPanel
        title="Support policy for studio plans"
        state={state}
        versions={versions}
        version={version}
        onVersionChange={setVersion}
        onAsk={() => {}}
        onResolve={(choices) => {
          setTimes(choices.times === "yours" ? YOURS : AGENTS)
          setVersions([...versions, { id: "d", by: "you", note: choices.times === "yours" ? "Kept your response times" : "Took the new response times", time: "now" }])
          setVersion("d")
          setState({ type: "saved" })
        }}
      >
        <div className="flex flex-col gap-3">
          <ArtifactPart id="who" label="Who this covers">
            <h3 className="text-title font-medium">Who this covers</h3>
            <p className="mt-1 text-prose text-pretty">Studios on a yearly plan, and anyone they invite as a guest. Trial accounts use the community forum.</p>
          </ArtifactPart>
          <ArtifactPart id="times" label="Response times" changed={settled && latest}>
            <h3 className="text-title font-medium">Response times</h3>
            {settled && latest ? (
              <Textarea
                aria-label="Response times"
                value={times}
                onChange={(event) => {
                  setTimes(event.target.value)
                  setState({ type: "edited" })
                }}
                onBlur={() => setState({ type: "saved" })}
                className="mt-2 min-h-0 md:text-prose"
              />
            ) : (
              <p className="mt-1 text-prose text-pretty">{latest ? times : "We aim to answer within two working days."}</p>
            )}
          </ArtifactPart>
          <ArtifactPart id="contact" label="How to reach us">
            <h3 className="text-title font-medium">How to reach us</h3>
            <p className="mt-1 text-prose text-pretty">Write from the help menu in the app, so the report carries your project and browser. Phone support is for outages only.</p>
          </ArtifactPart>
        </div>
      </ArtifactPanel>
    </div>
  )
}
