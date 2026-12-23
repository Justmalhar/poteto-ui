import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const PLANS = [
  { value: "solo", name: "Solo", note: "One person, 200 agent runs a month.", price: "$12", per: "a month" },
  { value: "team", name: "Team", note: "Shared projects, 2,000 runs a month.", price: "$30", per: "a seat a month" },
  { value: "usage", name: "Pay as you go", note: "No monthly fee. Stop at any time.", price: "$0.04", per: "a run" },
]

export default function RadioGroupPlans() {
  return (
    <div className="w-full max-w-md rounded-lg bg-card p-5">
      <RadioGroup defaultValue="team" aria-label="Plan">
        {PLANS.map((plan) => (
          <FieldLabel key={plan.value}>
            <Field orientation="horizontal">
              <RadioGroupItem value={plan.value} />
              <FieldContent>
                <FieldTitle>{plan.name}</FieldTitle>
                <FieldDescription>{plan.note}</FieldDescription>
              </FieldContent>
              <span className="flex shrink-0 flex-col items-end tabular-nums">
                <span className="text-label font-medium">{plan.price}</span>
                <span className="text-caption font-normal text-muted-foreground">{plan.per}</span>
              </span>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </div>
  )
}
