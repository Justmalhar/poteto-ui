import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function FieldDefault() {
  return (
    <div className="w-full max-w-sm rounded-lg bg-card p-5">
      <Field>
        <FieldLabel htmlFor="field-1-name">Assistant name</FieldLabel>
        <Input id="field-1-name" defaultValue="Poteto" />
        <FieldDescription>Shown above every reply in this workspace.</FieldDescription>
      </Field>
    </div>
  )
}
