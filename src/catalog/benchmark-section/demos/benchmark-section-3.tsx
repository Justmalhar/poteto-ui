import { BenchmarkSection, type BenchmarkMetric } from "@/components/sections/benchmark-section"

const metrics: BenchmarkMetric[] = [
  {
    id: "recall",
    label: "Recall",
    better: "higher",
    suffix: "%",
    max: 100,
    results: [
      {
        id: "needle",
        name: "Archive Search",
        description: "Find one clause in 2,000 contracts",
        scores: { current: 94, previous: 88, keyword: 61 },
        source: { label: "Internal test, invented for this demo" },
        date: "Oct 11, 2026",
        settings: "400 searches, top 5 results",
      },
    ],
  },
]

export default function BenchmarkSectionSingle() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <BenchmarkSection
        eyebrow={null}
        title="Better than our last release."
        description={null}
        models={[
          { id: "current", name: "Russet 2", own: true },
          { id: "previous", name: "Russet 1" },
          { id: "keyword", name: "Keyword search" },
        ]}
        metrics={metrics}
        note="Example data for a fictional model."
      />
    </div>
  )
}
