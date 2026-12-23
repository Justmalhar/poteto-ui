"use client"

import * as React from "react"
import { EyeIcon, PencilLineIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Spinner } from "@/components/ui/spinner"
import { StatusIcon } from "@/components/ui/status-icon"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { ConnectorAbility, ConnectorPermission } from "@/components/templates/connectors-data"

const CHOICES: { value: ConnectorPermission; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "ask", label: "Ask first" },
  { value: "on", label: "Allow" },
]

const KIND = {
  read: { icon: EyeIcon, title: "Reading", hint: "It can look, and nothing in the app changes." },
  change: { icon: PencilLineIcon, title: "Changing", hint: "Other people may see these. Ask first stops for your yes every time." },
}

function Group({ kind, children }: { kind: keyof typeof KIND; children: React.ReactNode }) {
  const id = React.useId()
  const { icon: Icon, title, hint } = KIND[kind]
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col">
      <h3 id={id} className="flex items-center gap-2 text-label font-medium">
        <Icon aria-hidden className="size-4 text-ink-3" />
        {title}
      </h3>
      <p className="mt-0.5 ps-6 text-ui font-normal text-pretty text-muted-foreground">{hint}</p>
      <ul className="mt-1.5 flex flex-col divide-y divide-border ps-6">{children}</ul>
    </section>
  )
}

function Words({ id, ability, className }: { id: string; ability: ConnectorAbility; className?: string }) {
  return (
    <div className={cn("min-w-0 flex-1", className)}>
      <p id={id} className="text-ui font-medium text-pretty wrap-break-word">
        {ability.label}
      </p>
      {ability.detail && (
        <p id={`${id}-detail`} className="mt-0.5 text-caption font-normal text-pretty text-muted-foreground">
          {ability.detail}
        </p>
      )}
      {ability.problem && (
        <p role="status" className="mt-1 flex items-start gap-1.5 text-caption font-medium text-pretty">
          <StatusIcon aria-hidden status="warning" className="mt-px size-3.5 shrink-0" />
          {ability.problem}
        </p>
      )}
    </div>
  )
}

function Row({ kind, ability, app, disabled, onChange }: { kind: "read" | "change"; ability: ConnectorAbility; app: string; disabled?: boolean; onChange?: (permission: ConnectorPermission) => void }) {
  const id = React.useId()
  const saving = ability.saving !== undefined
  return (
    <li className={cn("flex min-w-0 items-center gap-x-4 gap-y-2 py-3", kind === "change" && "flex-wrap")}>
      <Words id={id} ability={ability} className={kind === "change" ? "basis-48" : undefined} />
      <div className="ms-auto flex shrink-0 items-center gap-2" aria-busy={saving || undefined}>
        <span role="status" className="inline-flex items-center gap-1.5 text-caption font-medium text-muted-foreground">
          {saving && (
            <>
              <Spinner aria-hidden className="size-3.5" />
              Saving
            </>
          )}
        </span>
        {kind === "read" ? (
          <Switch
            aria-labelledby={id}
            aria-describedby={ability.detail ? `${id}-detail` : undefined}
            checked={ability.permission !== "off"}
            readOnly={saving}
            disabled={disabled || !onChange}
            onCheckedChange={(on) => onChange?.(on ? "on" : "off")}
          />
        ) : (
          <ToggleGroup size="sm" aria-label={`${ability.label} in ${app}`} value={[ability.permission]} disabled={disabled || !onChange} onValueChange={(value: string[]) => !saving && value[0] && onChange?.(value[0] as ConnectorPermission)}>
            {CHOICES.map((choice) => (
              <ToggleGroupItem key={choice.value} value={choice.value}>
                {choice.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>
    </li>
  )
}

type AccessProps = {
  app: string
  reads: ConnectorAbility[]
  changes: ConnectorAbility[]
  disabled?: boolean
  onChange?: (ability: string, permission: ConnectorPermission) => void
}

/** The stored permissions. Each control shows what the server has, and moves when the server agrees. */
function ConnectorAccess({ app, reads, changes, disabled, onChange }: AccessProps) {
  const rows = (kind: "read" | "change", list: ConnectorAbility[]) => list.map((ability) => <Row key={ability.id} kind={kind} ability={ability} app={app} disabled={disabled} onChange={onChange && ((permission) => onChange(ability.id, permission))} />)
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {reads.length > 0 && <Group kind="read">{rows("read", reads)}</Group>}
      {changes.length > 0 && <Group kind="change">{rows("change", changes)}</Group>}
    </div>
  )
}

/** Before connecting nothing is granted, so these are boxes to ask for and never switches that look on. */
function ConnectorChoices({ reads, changes, value, disabled, onChange }: { reads: ConnectorAbility[]; changes: ConnectorAbility[]; value: string[]; disabled?: boolean; onChange: (value: string[]) => void }) {
  const base = React.useId()
  const box = (ability: ConnectorAbility) => {
    const id = `${base}-${ability.id}`
    return (
      <li key={ability.id}>
        <label className={cn("flex min-w-0 cursor-pointer items-start gap-3 py-3", disabled && "cursor-default")}>
          <Checkbox aria-labelledby={id} disabled={disabled} checked={value.includes(ability.id)} onCheckedChange={(on) => onChange(on ? [...value, ability.id] : value.filter((entry) => entry !== ability.id))} className="mt-px" />
          <Words id={id} ability={ability} />
        </label>
      </li>
    )
  }
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {reads.length > 0 && <Group kind="read">{reads.map(box)}</Group>}
      {changes.length > 0 && <Group kind="change">{changes.map(box)}</Group>}
    </div>
  )
}

export { ConnectorAccess, ConnectorChoices }
