import * as React from "react"
import { TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { BASE_URL, type ApiEndpoint, type ApiMethod } from "@/components/templates/api-reference-data"
import { Code } from "@/components/templates/api-reference-response"

function Method({ method, className }: { method: ApiMethod; className?: string }) {
  return <span className={cn("shrink-0 font-mono text-meta font-medium", method === "DELETE" ? "text-destructive-ink" : "text-ink-3", className)}>{method}</span>
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h2 id={id} className="border-b border-border pb-3 text-title font-medium">
        {title}
      </h2>
      {children}
    </section>
  )
}

const ROW = "flex flex-col gap-1.5 border-b border-border py-4 last:border-0"
const TEXT = "text-label/5 font-normal text-pretty text-ink-64"

function EndpointIntro({ endpoint, onOpen, ref }: { endpoint: ApiEndpoint; onOpen: (id: string) => void; ref?: React.Ref<HTMLHeadingElement> }) {
  const { deprecated } = endpoint
  return (
    <header className="flex min-w-0 flex-col gap-4">
      <h1 ref={ref} tabIndex={-1} className="font-display text-[32px]/[36px] font-semibold tracking-[-0.03em] text-balance outline-none">
        {endpoint.title}
      </h1>
      <p className="max-w-xl text-title/6 font-normal text-pretty text-ink-64">{endpoint.description}</p>
      <div className="flex min-h-10 w-full items-center gap-2.5 rounded-sm bg-card ps-3 pe-1.5">
        <Method method={endpoint.method} />
        <code className="min-w-0 flex-1 truncate font-mono text-ui">{endpoint.path}</code>
        <CopyButton value={BASE_URL + endpoint.path} size="icon-sm" aria-label="Copy the address" />
      </div>
      {deprecated && (
        <div className="flex gap-3 rounded-lg bg-card p-4">
          <TriangleAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-warn" />
          <div className="flex flex-col items-start gap-1">
            <p className="text-label font-medium">Works until {deprecated.until}</p>
            <p className={TEXT}>{deprecated.reason}</p>
            {deprecated.replacement && (
              <Button variant="secondary" size="sm" className="mt-2" onClick={() => onOpen(deprecated.replacement!.id)}>
                Use {deprecated.replacement.label}
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function EndpointDetails({ endpoint }: { endpoint: ApiEndpoint }) {
  return (
    <div className="flex min-w-0 flex-col gap-10">
      {endpoint.params.length > 0 && (
        <Block title="Fields">
          <dl>
            {endpoint.params.map((param) => (
              <div key={param.name} className={ROW}>
                <dt className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <code className="font-mono text-ui font-medium">{param.name}</code>
                  <span className="text-caption text-muted-foreground">{param.type}</span>
                  {param.required && <span className="ms-auto text-caption font-medium">Required</span>}
                </dt>
                <dd className={TEXT}>
                  {param.description}
                  {param.fallback && ` It is ${param.fallback} if you leave it out.`}
                  {param.options && (
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {param.options.map((option) => (
                        <code key={option} className="rounded-xs bg-card px-1.5 py-0.5 font-mono text-caption text-foreground">
                          {option}
                        </code>
                      ))}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Block>
      )}
      {endpoint.events && (
        <Block title="Events when you stream">
          <dl>
            {endpoint.events.map((event) => (
              <div key={event.name} className={ROW}>
                <dt className="flex">
                  <code className="font-mono text-ui font-medium">{event.name}</code>
                </dt>
                <dd className={TEXT}>{event.description}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}
      <Block title={endpoint.events ? "Response without streaming" : "Response"}>
        <Code code={JSON.stringify(endpoint.response, null, 2)} language="json" label="Example response" className="mt-4 bg-card" />
      </Block>
      <Block title="Errors">
        <dl>
          {endpoint.errors.map((error) => (
            <div key={error.code} className={ROW}>
              <dt className="flex items-center gap-2.5">
                <Badge variant="outline" className="tabular-nums">{error.status}</Badge>
                <code className="font-mono text-ui font-medium">{error.code}</code>
              </dt>
              <dd className={TEXT}>
                {error.meaning} {error.fix}
              </dd>
            </div>
          ))}
        </dl>
      </Block>
    </div>
  )
}

export { EndpointDetails, EndpointIntro, Method }
