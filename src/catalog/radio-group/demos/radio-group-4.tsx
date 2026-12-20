import { FieldContent, FieldDescription, Field, FieldLabel, FieldTitle } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const MODELS = [
  { value: "haiku", name: "Haiku 5.5", note: "Fastest, for quick lookups and autocomplete." },
  { value: "sonnet", name: "Sonnet 5.5", note: "Balanced speed and depth for everyday chat." },
  { value: "opus", name: "Opus 5.5", note: "Deepest reasoning for long agent runs." },
]

export default function RadioGroupModelCards() {
  return (
    <div className="w-full max-w-sm rounded-lg bg-card p-5">
      <RadioGroup defaultValue="sonnet" aria-label="Model">
        {MODELS.map((model) => (
          <FieldLabel key={model.value}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{model.name}</FieldTitle>
                <FieldDescription>{model.note}</FieldDescription>
              </FieldContent>
              <RadioGroupItem value={model.value} />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </div>
  )
}
