"use client"

import * as React from "react"
import { ArrowLeftIcon, ArrowUpRightIcon, EyeIcon, PencilLineIcon, ShieldCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { ConnectorAccess, ConnectorChoices } from "@/components/templates/connectors-access"
import { STATUS, isConnected, type Connector, type ConnectorPermission } from "@/components/templates/connectors-data"
import { ConnectorIcon } from "@/components/templates/connectors-list"

type ConnectorActions = {
  /** Start the app's own sign in with the abilities the person ticked. */
  onConnect?: (id: string, abilities: string[]) => void
  /** The person gave up on the sign in window. */
  onCancelConnect?: (id: string) => void
  /** Sign in again, try again, fix access or ask an admin, by the status of the app. */
  onFix?: (id: string) => void
  /** Store the choice, set `saving` meanwhile, and change `permission` once it is stored. */
  onPermissionChange?: (id: string, ability: string, permission: ConnectorPermission) => void
  /** Make one harmless call and report it in `test`. */
  onTest?: (id: string) => void
  onDisconnect?: (id: string) => void
}

function Panel({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  const id = React.useId()
  return (
    <section aria-labelledby={title ? id : undefined} className={cn("flex min-w-0 flex-col gap-3 rounded-lg bg-card p-4 @xl/detail:p-5", className)}>
      {title && (
        <h3 id={id} className="text-label font-medium">
          {title}
        </h3>
      )}
      {children}
    </section>
  )
}

function Notice({ connector, onFix, onCancelConnect }: { connector: Connector } & Pick<ConnectorActions, "onFix" | "onCancelConnect">) {
  const { label, icon, action } = STATUS[connector.status]
  return (
    <section aria-label={label} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-card p-4 @xl/detail:px-5">
      <div role="status" className="flex min-w-0 flex-1 basis-56 items-start gap-2.5">
        {icon ? <StatusIcon aria-hidden status={icon} className="mt-px size-4 shrink-0" /> : <ShieldCheckIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />}
        <div className="min-w-0">
          <p className="text-label font-medium">{label}</p>
          {connector.note && <p className="mt-0.5 text-ui font-normal text-pretty text-muted-foreground">{connector.note}</p>}
        </div>
      </div>
      {action && onFix && (
        <Button size="sm" className="ms-6.5 @md/detail:ms-0" onClick={() => onFix(connector.id)}>
          {action}
        </Button>
      )}
      {connector.status === "reconnecting" && onCancelConnect && (
        <Button variant="secondary" size="sm" className="ms-6.5 @md/detail:ms-0" onClick={() => onCancelConnect(connector.id)}>
          Cancel
        </Button>
      )}
    </section>
  )
}

function Never({ items }: { items: string[] }) {
  return (
    <div className="flex min-w-0 items-start gap-2 rounded-sm bg-wash-faint px-3 py-2.5 text-ui font-normal">
      <ShieldCheckIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
      <p className="min-w-0 text-pretty">
        <span className="font-medium">It can never: </span>
        {items.join(", ")}.
      </p>
    </div>
  )
}

function Connect({ connector, onConnect, onCancelConnect }: { connector: Connector } & Pick<ConnectorActions, "onConnect" | "onCancelConnect">) {
  const { id, name, reads, changes, never } = connector
  const [picked, setPicked] = React.useState(() => [...reads, ...changes].filter((ability) => ability.asked).map((ability) => ability.id))
  const waiting = connector.status === "connecting"
  return (
    <Panel title={`What may it do in ${name}?`}>
      <ConnectorChoices reads={reads} changes={changes} value={picked} disabled={waiting} onChange={setPicked} />
      {never && never.length > 0 && <Never items={never} />}
      <div className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
        {waiting ? (
          <>
            <p role="status" className="flex min-w-0 flex-1 basis-52 items-start gap-2 text-ui font-normal text-pretty">
              <StatusIcon aria-hidden status="running" className="mt-px size-4 shrink-0" />
              Finish signing in at {name}. Nothing is shared until you do.
            </p>
            {onCancelConnect && (
              <Button variant="secondary" size="sm" onClick={() => onCancelConnect(id)}>
                Cancel
              </Button>
            )}
          </>
        ) : (
          <>
            <Button disabled={!onConnect || picked.length === 0} onClick={() => onConnect?.(id, picked)}>
              Continue to {name}
              <ArrowUpRightIcon aria-hidden data-icon="inline-end" />
            </Button>
            <p className="min-w-0 flex-1 basis-40 text-caption font-normal text-pretty text-muted-foreground">
              {picked.length === 0 ? "Tick at least one." : "You sign in there and can change this later. Any change starts at Ask first."}
            </p>
          </>
        )}
      </div>
    </Panel>
  )
}

function Test({ connector, onTest }: { connector: Connector; onTest: (id: string) => void }) {
  const { test, id } = connector
  const running = test?.status === "running"
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
      <p role="status" className="flex min-w-0 flex-1 basis-48 items-start gap-2 text-ui font-normal text-pretty text-muted-foreground">
        {test && <StatusIcon aria-hidden status={running ? "running" : test.status === "passed" ? "done" : "failed"} className="mt-px size-4 shrink-0" />}
        <span className="min-w-0">{test?.text ?? (running ? "Making one read" : "Make one harmless read to see that it works.")}</span>
      </p>
      <Button variant="secondary" size="sm" focusableWhenDisabled loading={running} onClick={() => onTest(id)}>
        Test it
      </Button>
    </div>
  )
}

type ConnectorDetailProps = ConnectorActions & {
  connector: Connector
  container: React.RefObject<HTMLElement | null>
  headingRef: React.RefObject<HTMLHeadingElement | null>
  onBack: () => void
}

function ConnectorDetail({ connector, container, headingRef, onBack, onConnect, onCancelConnect, onFix, onPermissionChange, onTest, onDisconnect }: ConnectorDetailProps) {
  const [leaving, setLeaving] = React.useState(false)
  const left = React.useRef(false)
  const { id, name, about, account, status, reads, changes, never = [], usedBy = [], activity = [] } = connector
  const connected = isConnected(connector)
  const locked = status === "blocked" || status === "requested"

  return (
    <div className="@container/detail mx-auto flex w-full max-w-[760px] min-w-0 flex-col gap-3 px-3 pt-3 pb-8 @4xl/apps:px-5 @4xl/apps:pt-5">
      <Button variant="ghost" size="sm" onClick={onBack} className="self-start text-ink-64 hover:text-foreground @4xl/apps:hidden">
        <ArrowLeftIcon aria-hidden data-icon="inline-start" />
        All apps
      </Button>
      <header className="flex min-w-0 items-center gap-3 px-1 pb-1">
        <ConnectorIcon connector={connector} className="size-11 bg-card [&_svg]:size-5" />
        <div className="min-w-0 flex-1">
          <h2 ref={headingRef} tabIndex={-1} className="truncate text-heading font-medium outline-none">
            {name}
          </h2>
          <p className="text-ui font-normal text-pretty wrap-break-word text-muted-foreground">{connected && account ? account : about}</p>
        </div>
        {status === "connected" && (
          <span className="flex shrink-0 items-center gap-1.5 text-ui font-medium">
            <StatusIcon aria-hidden status="done" className="size-4" />
            Connected
          </span>
        )}
      </header>

      {status !== "connected" && status !== "available" && status !== "connecting" && <Notice connector={connector} onFix={onFix} onCancelConnect={onCancelConnect} />}

      {locked ? (
        <Panel title="What it could do">
          <ul className="flex flex-col gap-2">
            {[...reads.map((ability) => ({ ...ability, Icon: EyeIcon })), ...changes.map((ability) => ({ ...ability, Icon: PencilLineIcon }))].map(({ id: key, label, Icon }) => (
              <li key={key} className="flex min-w-0 items-start gap-2.5 text-ui font-normal">
                <Icon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
                <span className="min-w-0 text-pretty">{label}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : !connected ? (
        <Connect key={id} connector={connector} onConnect={onConnect} onCancelConnect={onCancelConnect} />
      ) : (
        <>
          <Panel>
            <ConnectorAccess app={name} reads={reads} changes={changes} onChange={onPermissionChange && ((ability, permission) => onPermissionChange(id, ability, permission))} />
            {never.length > 0 && <Never items={never} />}
          </Panel>
          {(activity.length > 0 || (onTest && (status === "connected" || status === "partial"))) && (
            <Panel title="What it did last">
              {activity.length > 0 && (
                <ul className="flex flex-col gap-2.5">
                  {activity.map((entry) => {
                    const Icon = entry.kind === "read" ? EyeIcon : PencilLineIcon
                    return (
                      <li key={entry.id} className="flex min-w-0 items-start gap-2.5 text-ui font-normal">
                        <Icon aria-label={entry.kind === "read" ? "Read" : "Changed"} className="mt-px size-4 shrink-0 text-ink-3" />
                        <span className="min-w-0 flex-1 text-pretty wrap-break-word">{entry.text}</span>
                        <span className="shrink-0 text-caption font-medium text-muted-foreground tabular-nums">{entry.when}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
              {onTest && (status === "connected" || status === "partial") && <Test connector={connector} onTest={onTest} />}
            </Panel>
          )}
          {onDisconnect && (
            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 px-1 pt-1">
              <p className="min-w-0 flex-1 basis-48 text-ui font-normal text-pretty text-muted-foreground">{usedBy.length > 0 ? `Used by ${usedBy.join(", ")}.` : "No agent uses it yet."}</p>
              <Button variant="destructive" size="sm" onClick={() => {
                  left.current = false
                  setLeaving(true)
                }}>
                Disconnect
              </Button>
            </div>
          )}
        </>
      )}

      <AlertDialog open={leaving} onOpenChange={setLeaving}>
        {/* The Disconnect button is gone once it is done, so focus goes to the name of the app. */}
        <AlertDialogContent container={container} finalFocus={() => (left.current ? headingRef.current : true)}>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect {name}?</AlertDialogTitle>
            <AlertDialogDescription>The assistant loses access right away. Answers it already gave stay in your chats.</AlertDialogDescription>
          </AlertDialogHeader>
          {usedBy.length > 0 && (
            <div className="rounded-sm bg-wash-faint px-3 py-2.5">
              <p className="text-caption font-medium text-muted-foreground">These stop working</p>
              <ul className="mt-1 flex flex-col gap-1 text-ui font-medium">
                {usedBy.map((agent) => (
                  <li key={agent} className="wrap-break-word">
                    {agent}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                left.current = true
                setLeaving(false)
                onDisconnect?.(id)
              }}
            >
              Disconnect
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export { ConnectorDetail }
export type { ConnectorActions }
