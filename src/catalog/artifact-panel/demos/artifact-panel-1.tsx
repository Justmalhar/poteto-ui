"use client"

import * as React from "react"
import { ArtifactPanel, ArtifactPart, type ArtifactState, type ArtifactTarget, type ArtifactVersion } from "@/components/ai/artifact-panel"

type Part = { id: string; label: string; body: string }

const PARTS: Part[] = [
  { id: "summary", label: "Summary", body: "Checkout still reads tax rates from a table we edit by hand. On Tuesday 16 June it moves to the rates service that invoicing has used since March. Customers see the same totals, and we stop editing rates by hand." },
  { id: "steps", label: "Steps", body: "Compare both sources on live carts for one week.\nSend 5% of carts to the service on Tuesday morning.\nGo to 50% on Wednesday if fewer than 1 in 10,000 totals differ.\nFinish on Thursday and make the old table read only." },
  { id: "rollback", label: "Rollback", body: "Turn off the checkout-rates flag. Carts go back to the table within a minute, and no order needs a correction because the rate is stored with each order." },
  { id: "owners", label: "Owners", body: "Ines Correia runs the switch and watches totals. Kwame Boateng is on call for the rates service. Priya Raman tells support before each step." },
]

const REWRITE: Record<string, string> = {
  summary: "On Tuesday 16 June, checkout starts to read tax rates from the service that invoicing has used since March. Totals stay the same. Nobody edits a rate table by hand again.",
  steps: "Monday 8 June: compare both sources on live carts.\nTuesday 16 June, 09:00: send 5% of carts to the service.\nWednesday 17 June: go to 50% if fewer than 1 in 10,000 totals differ.\nThursday 18 June: finish, and make the old table read only.",
  rollback: "Ines turns off the checkout-rates flag. Carts go back to the table within a minute. If more than 1 in 10,000 totals differ, she does this without asking first.",
  owners: "Ines Correia runs the switch and can stop it alone. Kwame Boateng is on call for the rates service all week. Priya Raman tells support before each step.",
}

const HISTORY: ArtifactVersion[] = [
  { id: "v1", by: "agent", note: "First draft", time: "10:04" },
  { id: "v2", by: "agent", note: "Named an owner for each step", time: "10:07" },
  { id: "v3", by: "you", note: "Moved the switch to 16 June", time: "10:15" },
  { id: "v4", by: "agent", note: "Rollback is one flag now", time: "10:16" },
]

const OLDER = "Restore the rate table from the nightly copy, then deploy the last release of checkout. This takes about 25 minutes."

function draftOf(version: string, parts: Record<string, Part[]>): Part[] {
  if (parts[version]) return parts[version]
  return PARTS.map((part) => (part.id === "rollback" && version !== "v4" ? { ...part, body: OLDER } : part))
    .filter((part) => part.id !== "owners" || version !== "v1")
    .map((part) => (version === "v1" || version === "v2" ? { ...part, body: part.body.replace("16 June", "9 June") } : part))
}

export default function ArtifactPanelPlan() {
  const [versions, setVersions] = React.useState(HISTORY)
  const [version, setVersion] = React.useState("v4")
  const [parts, setParts] = React.useState<Record<string, Part[]>>({})
  const [changed, setChanged] = React.useState<Record<string, string>>({ v3: "summary", v4: "rollback" })
  const [state, setState] = React.useState<ArtifactState>({ type: "saved" })
  const timer = React.useRef<ReturnType<typeof setInterval>>(undefined)
  React.useEffect(() => () => clearInterval(timer.current), [])

  // Stands in for your agent: it rewrites one part, a few words at a time.
  const ask = (request: string, target?: ArtifactTarget) => {
    const id = `v${versions.length + 1}`
    const base = draftOf(version, parts)
    const part = base.find((entry) => entry.id === target?.part) ?? base[0]
    const words = (REWRITE[part.id] === part.body ? PARTS.find((entry) => entry.id === part.id)!.body : REWRITE[part.id]).split(/(?<=\s)/)
    let shown = 0
    const write = () => {
      shown = Math.min(words.length, shown + 2)
      setParts((all) => ({ ...all, [id]: base.map((entry) => (entry.id === part.id ? { ...entry, body: words.slice(0, shown).join("") } : entry)) }))
      if (shown < words.length) return
      clearInterval(timer.current)
      setState({ type: "saved" })
    }
    setVersions([...versions, { id, by: "agent", note: request, time: "now" }])
    setChanged((all) => ({ ...all, [id]: part.id }))
    setVersion(id)
    setState({ type: "writing", part: part.label })
    write()
    timer.current = setInterval(write, 90)
  }

  return (
    <div className="h-[600px] w-full max-w-[720px]">
      <ArtifactPanel
        title="Move checkout to the rates service"
        state={state}
        versions={versions}
        version={version}
        onVersionChange={setVersion}
        source={draftOf(version, parts).map((part) => `## ${part.label}\n\n${part.body}`).join("\n\n")}
        onAsk={ask}
        onStop={() => {
          clearInterval(timer.current)
          setState({ type: "stopped" })
        }}
        onRestore={(id) => {
          const next = `v${versions.length + 1}`
          setParts((all) => ({ ...all, [next]: draftOf(id, all) }))
          setVersions([...versions, { id: next, by: "you", note: `Restored version ${versions.findIndex((entry) => entry.id === id) + 1}`, time: "now" }])
          setVersion(next)
          setState({ type: "saved" })
        }}
        onDownload={() => {}}
      >
        <div className="flex flex-col gap-3">
          {draftOf(version, parts).map((part) => (
            <ArtifactPart key={part.id} id={part.id} label={part.label} changed={changed[version] === part.id && state.type !== "writing"}>
              <h3 className="text-title font-medium">{part.label}</h3>
              {part.id === "steps" ? (
                <ol className="mt-1.5 flex list-decimal flex-col gap-1 pl-5 text-prose text-pretty marker:text-muted-foreground marker:tabular-nums">
                  {part.body.split("\n").map((line, index) => <li key={index}>{line}</li>)}
                </ol>
              ) : (
                <p className="mt-1 text-prose text-pretty">{part.body}</p>
              )}
            </ArtifactPart>
          ))}
        </div>
      </ArtifactPanel>
    </div>
  )
}
