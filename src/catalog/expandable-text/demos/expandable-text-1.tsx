import { ExpandableText } from "@/components/ui/expandable-text"

export default function ExpandableTextPrompt() {
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-5">
      <div className="ml-auto max-w-[88%] rounded-lg bg-muted px-4 pt-3 pb-2.5 text-prose">
        <ExpandableText lines={5}>
          <p>Rewrite our refund policy so a customer can read it in under a minute. Keep these rules exactly as they are:</p>
          <ul className="my-2 list-disc pl-5">
            <li>30 days for hardware, counted from delivery</li>
            <li>14 days for annual plans, prorated after that</li>
            <li>No refunds on gift cards</li>
            <li>Return shipping is free inside the EU</li>
          </ul>
          <p>
            Our support team gets about 40 questions a week on the prorated part, so add one worked example with real numbers. Use the plan
            price of 240 euros and a customer who leaves after 5 months. Do not mention store credit, because we stopped offering it in March.
          </p>
        </ExpandableText>
      </div>
      <p className="text-prose">
        Here is a version that reads in about 50 seconds. The worked example shows a 140 euro refund for the 7 months left on the plan.
      </p>
    </div>
  )
}
