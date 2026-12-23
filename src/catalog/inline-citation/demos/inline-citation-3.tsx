import { InlineCitation } from "@/components/ai/inline-citation"
import type { Source } from "@/components/ai/sources"

const LEASE: Source = {
  url: "/files/halden-lease-2024.pdf#page=12",
  file: "halden-lease-2024.pdf",
  title: "Lease, section 9: ending early",
  location: "Page 12",
  passage: "The tenant may end this lease after 24 months by giving written notice of no less than 6 months.",
}
const PORTAL: Source = { url: "https://portal.halden-estates.example/tenants/notices", title: "How to give notice", description: "Notices go to the property manager by post or through the portal.", access: "sign-in" }
const RATES: Source = { url: "https://www.city.example/business/rates-2024", title: "Business rates for 2024", access: "dead" }

export default function InlineCitationPlaces() {
  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        You can end the lease from March with six months of notice
        <InlineCitation index={1} source={LEASE} />. Send it through the tenant portal or by post
        <InlineCitation index={2} source={PORTAL} />. Rates for the empty months were $1,240 in 2024
        <InlineCitation index={3} source={RATES} />, but that page is gone, so check the figure with the city.
      </p>
    </div>
  )
}
