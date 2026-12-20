import { MarkdownText } from "@/components/ai/markdown-text"

const ANSWER = `### Which plan fits a team of 12

| Plan | Seats | Price per month |
| --- | :---: | ---: |
| Starter | 5 | $0 |
| Team | 25 | $96 |
| Business | Unlimited | $480 |

The *Team* plan covers you with room for 13 more people. Two caveats:

1. SSO is Business only
2. Audit logs keep 30 days on Team, a full year on Business

> Annual billing takes 20% off either paid plan.

Full details on the [pricing page](https://example.com/pricing). ~~Seat overages bill weekly.~~ They now bill monthly.`

export default function MarkdownTextRich() {
  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-5">
      <MarkdownText text={ANSWER} />
    </div>
  )
}
