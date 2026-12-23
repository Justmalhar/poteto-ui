import { WebSearch, type WebSearchQuery } from "@/components/ai/web-search"

const QUERIES: WebSearchQuery[] = [
  {
    query: "heat pump running cost older house 2026",
    results: [
      { url: "https://www.energysavingtrust.org.uk/advice/heat-pumps", title: "Heat pump advice for older homes" },
      { url: "https://www.which.co.uk/reviews/heat-pumps/costs", title: "What a heat pump costs to run", outcome: "refused", reason: "the site turns away automated visitors" },
      { url: "https://www.reddit.com/r/heatpumps/comments/older_house_bills", title: "Our bills after one winter", outcome: "skipped", reason: "one person's account, not measured data" },
    ],
  },
  { query: "\"Vitocal 250-A\" noise test 1930s terrace", results: [], empty: true },
  {
    query: "heat pump noise limit garden boundary",
    results: [
      { url: "https://www.planningportal.co.uk/permission/heat-pumps", title: "Heat pumps and planning permission" },
      { url: "https://www.mcscertified.com/noise-standard", title: "The noise standard, MCS 020" },
    ],
  },
]

export default function WebSearchUnread() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <WebSearch queries={QUERIES} defaultOpen />
      <p className="text-prose font-normal text-foreground">
        I found the noise limit and general running costs. One cost comparison would not let me in, so open it yourself if you want a second figure.
      </p>
    </div>
  )
}
