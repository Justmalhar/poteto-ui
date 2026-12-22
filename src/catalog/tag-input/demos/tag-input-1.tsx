"use client"

import * as React from "react"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { TagInput } from "@/components/ui/tag-input"

function domainProblem(tag: string) {
  if (!URL.canParse(`https://${tag}`) || new URL(`https://${tag}`).hostname !== tag) return "leave out the path and the https part"
  return tag.includes(".") ? null : "add an ending such as .com"
}

export default function TagInputAgentAccess() {
  const [domains, setDomains] = React.useState(["docs.fernway.io", "status.fernway.io", "github.com"])
  const [stops, setStops] = React.useState(["\n\nCustomer:", "</answer>", "END "])
  return (
    <FieldGroup className="max-w-[440px] gap-5 rounded-lg bg-card p-5 shadow-ring">
      <Field>
        <FieldLabel htmlFor="agent-domains">Sites the agent may open</FieldLabel>
        <TagInput
          id="agent-domains"
          noun="domain"
          inputMode="url"
          placeholder="Add a domain"
          value={domains}
          onValueChange={setDomains}
          normalize={(tag) => tag.trim().toLowerCase()}
          validate={domainProblem}
        />
        <FieldDescription>Paste a list to add them all.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="agent-stops">Stop sequences</FieldLabel>
        <TagInput id="agent-stops" noun="stop sequence" literal max={4} placeholder="Add text" value={stops} onValueChange={setStops} />
        <FieldDescription>Spaces count, so they are shown. Type \n for a new line.</FieldDescription>
      </Field>
    </FieldGroup>
  )
}
