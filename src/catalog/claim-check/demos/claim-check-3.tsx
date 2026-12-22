import { ClaimCheck } from "@/components/ai/claim-check"

export default function ClaimCheckNarrow() {
  return (
    <ClaimCheck
      className="max-w-[300px]"
      defaultDoubtful
      defaultClaimId="fee"
      answer={[
        {
          id: "cancel",
          text: "You can cancel at any time.",
          verdict: "supported",
          passages: [{ source: { url: "https://quarrygym.example/terms", title: "Membership terms" }, text: "Members may cancel at any time in the app." }],
        },
        {
          id: "fee",
          text: "There is no fee.",
          verdict: "contradicted",
          passages: [
            {
              source: { url: "https://quarrygym.example/terms", title: "Membership terms" },
              text: "A $25 fee applies when a member leaves in the first three months.",
              match: "A $25 fee applies",
            },
          ],
        },
        { id: "freeze", text: "Most people freeze their plan instead.", verdict: "unsupported", note: "No source says how many people do this." },
      ]}
    />
  )
}
