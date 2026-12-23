import { Sources, type Source } from "@/components/ai/sources"

const SOURCES: Source[] = [
  {
    url: "/files/halden-lease-2024.pdf#page=12",
    file: "halden-lease-2024.pdf",
    title: "Lease, section 9: ending early",
    location: "Page 12",
    passage: "The tenant may end this lease after 24 months by giving written notice of no less than 6 months.",
  },
  { url: "/files/rent-history.xlsx", file: "rent-history.xlsx", title: "Rent paid since 2024", location: "Rows 14 to 38" },
  { url: "https://portal.halden-estates.example/tenants/notices", title: "How to give notice", access: "sign-in" },
  { url: "https://www.city.example/business/rates-2024", title: "Business rates for 2024", access: "dead", savedCopy: "https://archive.example/2024/city-rates" },
  { url: "https://blog.lettings.example/break-clauses", title: "Break clauses explained", access: "dead" },
]

export default function SourcesPlaces() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">You can leave in March if the landlord has your written notice by the end of September.</p>
      <Sources sources={SOURCES} defaultOpen />
    </div>
  )
}
