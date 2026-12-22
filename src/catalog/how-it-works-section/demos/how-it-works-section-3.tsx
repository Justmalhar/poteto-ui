"use client"

import { HowItWorksSection, type HowItWorksStep } from "@/components/sections/how-it-works-section"
import { FileDiffView } from "@/components/ai/code-diff"
import { Message } from "@/components/ai/message"
import { TerminalBlock } from "@/components/ai/terminal-block"

const steps: HowItWorksStep[] = [
  { id: "describe", title: "Describe the bug", description: "Paste the error or the ticket. No template to fill in." },
  { id: "review", title: "Review the change", description: "The fix arrives as a diff you can edit." },
  { id: "ship", title: "Ship it", description: "Tests run on your own machines before anything merges." },
]

function FixScene({ step, solo }: { step: number; solo?: boolean }) {
  const shows = (from: number) => (solo ? step === from : step >= from)
  return (
    <div className={solo ? "flex flex-col gap-4 rounded-lg bg-card p-4" : "flex min-h-[440px] flex-col gap-4 rounded-lg bg-card p-4"}>
      {shows(0) && (
        <Message role="user" animate={false}>
          Search breaks when the query has a trailing space.
        </Message>
      )}
      {shows(1) && (
        <FileDiffView
          collapsible={false}
          className="animate-in fade-in duration-[220ms] motion-reduce:animate-none"
          diff={{
            path: "search/parse.ts",
            lines: [
              { type: "context", text: "export function parse(query: string) {" },
              { type: "removed", text: '  return query.split(" ")' },
              { type: "added", text: "  return query.trim().split(/\\s+/)" },
              { type: "context", text: "}" },
            ],
          }}
        />
      )}
      {shows(2) && (
        <TerminalBlock
          className="animate-in fade-in duration-[220ms] motion-reduce:animate-none"
          command="bun test search"
          lines={["search/parse.test.ts", "  trailing space  pass", "  double space    pass", "18 passed, 0 failed"]}
          status="ok"
          duration={2.3}
        />
      )}
    </div>
  )
}

export default function HowItWorksSectionCustom() {
  return (
    <HowItWorksSection
      eyebrow="For engineers"
      title="From error to merged."
      description="The same scene builds up as you move through the steps."
      steps={steps}
      scene={(step, { solo }) => <FixScene step={step} solo={solo} />}
      autoPlay={false}
    />
  )
}
