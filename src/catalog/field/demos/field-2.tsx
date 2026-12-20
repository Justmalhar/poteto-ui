import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function FieldFieldset() {
  return (
    <div className="w-full max-w-sm rounded-lg bg-card p-5">
      <FieldSet>
        <FieldLegend>Connect a provider</FieldLegend>
        <FieldDescription>Keys are encrypted and never shown again.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="field-2-key">API key</FieldLabel>
            <Input id="field-2-key" type="password" placeholder="sk-ant-..." />
          </Field>
          <Field>
            <FieldLabel htmlFor="field-2-org">Organization ID</FieldLabel>
            <Input id="field-2-org" placeholder="org_..." />
          </Field>
          <FieldSeparator>Or</FieldSeparator>
          <Field>
            <FieldLabel htmlFor="field-2-proxy">Proxy URL</FieldLabel>
            <Input id="field-2-proxy" placeholder="https://gateway.internal/v1" />
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  )
}
