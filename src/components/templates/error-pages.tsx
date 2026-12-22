"use client"

import * as React from "react"
import { SproutIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Composer } from "@/components/ai/composer"
import { Message } from "@/components/ai/message"
import { ERROR_COPY, type ErrorKind } from "@/components/templates/error-pages-data"
import { Accounts, Action, Matches, RequestId, RetryRow, useRetry, type ErrorAccount, type ErrorAction, type ErrorMatch } from "@/components/templates/error-pages-parts"

type ErrorPageProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  kind: ErrorKind
  brand?: { name: string; mark?: React.ReactNode; href?: string }
  /** What the person tried: the address, or the message that did not send. */
  tried?: string
  title?: string
  description?: React.ReactNode
  /** The first one is the main button. */
  actions?: ErrorAction[]
  /** Pages close to what they wanted. */
  matches?: ErrorMatch[]
  /** Turns on the field at the bottom. Return matches to replace the list, or nothing if you open a chat. */
  onAsk?: (text: string) => void | ErrorMatch[] | Promise<void | ErrorMatch[]>
  askPlaceholder?: string
  accounts?: ErrorAccount[]
  onSwitchAccount?: (id: string) => void | Promise<unknown>
  /** Called by the button, by the countdown, and when the browser comes back online. Reject to keep waiting. */
  onRetry?: () => Promise<unknown>
  /** Seconds before the first try. It doubles after each miss, up to a minute. */
  retryAfter?: number
  /** Replaces the title once a retry worked. */
  backTitle?: string
  requestId?: string
  links?: { label: string; href: string }[]
}

function ErrorPage({
  kind,
  brand = { name: "Fennel", mark: <SproutIcon aria-hidden className="size-5" /> },
  tried,
  title = ERROR_COPY[kind].title,
  description = ERROR_COPY[kind].description,
  actions = [],
  matches,
  onAsk,
  askPlaceholder = "What were you looking for?",
  accounts,
  onSwitchAccount,
  onRetry,
  retryAfter,
  backTitle = "It works again",
  requestId,
  links = [],
  className,
  ...props
}: ErrorPageProps) {
  const titleId = React.useId()
  const retry = useRetry(retryAfter, onRetry)
  const [asked, setAsked] = React.useState<{ text: string; matches?: ErrorMatch[] | null } | null>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const latest = React.useRef(0)
  const back = retry.phase === "back"
  const { status } = ERROR_COPY[kind]
  const found = asked ? asked.matches : matches
  const { retry: tryAgain } = retry

  React.useEffect(() => {
    window.addEventListener("online", tryAgain)
    return () => window.removeEventListener("online", tryAgain)
  }, [tryAgain])

  // Success removes the retry button. If focus went with it, the new title takes it.
  React.useEffect(() => {
    if (back && document.activeElement === document.body) heading.current?.focus()
  }, [back])

  const ask = async (text: string) => {
    const turn = ++latest.current
    setAsked({ text })
    let next: void | ErrorMatch[]
    try {
      next = await onAsk?.(text)
    } catch {
      next = []
    }
    if (turn === latest.current) setAsked({ text, matches: next ?? null })
  }

  return (
    <div data-slot="error-page" data-kind={kind} className={cn("@container h-full min-h-0 w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex h-16 shrink-0 items-center px-4 @2xl:px-6">
          <a href={brand.href ?? "#"} className="focus-ring -mx-1 flex h-9 items-center gap-1.5 rounded-full px-1 font-display text-title font-semibold">
            {brand.mark}
            {brand.name}
          </a>
        </header>

        <section aria-labelledby={titleId} className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-[592px] flex-col justify-center gap-8 px-4 py-8">
            {tried && (
              <Message role="user" footer={kind === "offline" ? <span role="status">{back ? "Sent" : "Waiting to send"}</span> : undefined}>
                <span className="[overflow-wrap:anywhere]">{tried}</span>
              </Message>
            )}
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <h1 ref={heading} id={titleId} tabIndex={-1} aria-live="polite" className="outline-none font-display text-[32px]/[36px] font-semibold tracking-[-0.03em] text-balance @2xl:text-[40px]/[44px]">
                  {back ? backTitle : title}
                </h1>
                {!back && <p className="max-w-[52ch] text-title/6 font-normal text-pretty text-ink-64">{description}</p>}
              </div>

              {accounts && <Accounts items={accounts} onSwitch={onSwitchAccount} />}
              {asked && (
                <p role="status" className="text-ui font-normal text-muted-foreground">
                  {asked.matches === undefined ? "Looking" : asked.matches === null ? "Opening a chat" : asked.matches.length ? `Closest to \u201c${asked.text}\u201d` : `Nothing matches \u201c${asked.text}\u201d. Try fewer words.`}
                </p>
              )}
              {!!found?.length && <Matches items={found} label={asked ? "Search results" : "Pages close to this one"} />}
              {onRetry && <RetryRow {...retry} />}
              {actions.length > 0 && !back && (
                <div className="flex flex-wrap gap-2">
                  {actions.map((action, index) => (
                    <Action key={action.id} action={action} primary={index === 0 && !onRetry && !matches} />
                  ))}
                </div>
              )}
              {(status || requestId || links.length > 0) && !back && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted-foreground">
                  {status && <span className="tabular-nums">Error {status}</span>}
                  {requestId && <RequestId id={requestId} />}
                  {links.map((link) => (
                    <a key={link.label} href={link.href} className="focus-ring hit-area rounded-xs underline decoration-rule underline-offset-4 hover:text-foreground">
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {onAsk && (
          <div className="mx-auto w-full max-w-[592px] shrink-0 px-4 pt-2 pb-4 @2xl:pb-6">
            <Composer placeholder={askPlaceholder} onSubmit={(text) => void ask(text)} />
          </div>
        )}
      </div>
    </div>
  )
}

export { ErrorPage }
export type { ErrorPageProps }
