import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function FieldInvalidDisabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 rounded-lg bg-card p-5">
      <Field data-invalid>
        <FieldLabel htmlFor="field-3-temp">Temperature</FieldLabel>
        <Input id="field-3-temp" type="number" step={0.1} defaultValue={1.8} aria-invalid />
        <FieldError errors={[{ message: "Use a value between 0 and 1." }]} />
      </Field>
      <Field data-disabled="true">
        <FieldLabel htmlFor="field-3-seat">Seats</FieldLabel>
        <Input id="field-3-seat" defaultValue="12" disabled />
        <FieldDescription>Billing is managed by your organization.</FieldDescription>
      </Field>
    </div>
  )
}
