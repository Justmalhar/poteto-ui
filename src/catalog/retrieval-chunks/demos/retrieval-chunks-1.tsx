import { RetrievalChunks } from "@/components/ai/retrieval-chunks"

const CHUNKS = [
  {
    id: "c1",
    document: "Employee Handbook 2026.pdf",
    location: "p. 14",
    score: 0.92,
    snippet: "Full time employees accrue 1.67 days of paid leave per month, up to 20 days a year. Unused days carry over until March 31 of the following year.",
  },
  {
    id: "c2",
    document: "Leave Policy FAQ.md",
    location: "Carry over",
    score: 0.81,
    snippet: "Carried over days expire on March 31. You can request a one time extension of up to 5 days through your manager if a project blocked your leave.",
  },
  {
    id: "c3",
    document: "Employee Handbook 2026.pdf",
    location: "p. 15",
    score: 0.58,
    snippet: "Part time employees accrue leave in proportion to their contracted hours.",
  },
]

export default function RetrievalChunksOpen() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        You earn 20 days a year and unused days roll over until March 31. If a project kept you from taking them, your manager can extend up to 5 days once.
      </p>
      <RetrievalChunks chunks={CHUNKS} defaultOpen />
    </div>
  )
}
