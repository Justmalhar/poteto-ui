"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { NumberField } from "@/components/ui/number-field"

export default function NumberFieldForm() {
  const [saved, setSaved] = React.useState("")
  return (
    <form
      className="w-full max-w-[380px] rounded-lg bg-card p-5 shadow-ring"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSaved(`Saved: stop after ${data.get("steps")} steps or ${data.get("timeout")} seconds.`)
      }}
    >
      <FieldGroup className="gap-5">
        <Field>
          <FieldLabel htmlFor="run-steps">Steps before the agent stops</FieldLabel>
          <NumberField id="run-steps" name="steps" defaultValue={40} min={1} max={200} decimals={0} required />
          <FieldDescription>Most research runs finish in 12.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="run-timeout">Time limit</FieldLabel>
          <NumberField id="run-timeout" name="timeout" min={30} max={3600} step={30} decimals={0} unit="seconds" placeholder="Not set" required />
          <FieldDescription>From 30 seconds to an hour. Type 1.5k or 1,500.</FieldDescription>
        </Field>
        <div className="flex min-h-9 items-center justify-between gap-3">
          <p role="status" className="min-w-0 text-ui text-muted-foreground">{saved}</p>
          <Button type="submit">Save</Button>
        </div>
      </FieldGroup>
    </form>
  )
}
