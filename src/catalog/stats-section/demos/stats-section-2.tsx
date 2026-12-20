import { StatsSection } from "@/components/sections/stats-section"

export default function StatsSectionPanel() {
  return (
    <StatsSection
      layout="panel"
      surface="stage"
      eyebrow="Built for production"
      title="Fast, steady and everywhere."
      stats={[
        { value: 180, suffix: "ms", label: "Median time to first token", detail: "Poteto Swift, all regions" },
        { value: 0.9998, format: { style: "percent", maximumFractionDigits: 2 }, label: "API uptime", detail: "Trailing twelve months" },
        { value: 14, label: "Regions with local inference", detail: "Data stays where it starts" },
        { value: 38_000, format: { notation: "compact" }, label: "Teams building on the API", detail: "As of December 2026" },
      ]}
    />
  )
}
