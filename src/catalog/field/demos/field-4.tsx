import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field"
import { Checkbox } from "@/components/ui/checkbox"

export default function FieldChoiceCards() {
  return (
    <div className="w-full max-w-sm rounded-lg bg-card p-5">
      <FieldGroup className="gap-3">
        <FieldLabel>
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <FieldContent>
              <FieldTitle>Share chat history with the agent</FieldTitle>
              <FieldDescription>Lets it pick up where your last session ended.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldLabel>
        <FieldLabel>
          <Field orientation="horizontal">
            <Checkbox />
            <FieldContent>
              <FieldTitle>Run tools without asking</FieldTitle>
              <FieldDescription>Skips the approval card for read-only tools.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldLabel>
      </FieldGroup>
    </div>
  )
}
