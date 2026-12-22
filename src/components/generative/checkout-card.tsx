"use client"

import * as React from "react"
import { ChevronDownIcon, CreditCardIcon, PackageIcon, ShieldCheckIcon, ShoppingBagIcon, TriangleAlertIcon, TruckIcon, Undo2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { CopyButton } from "@/components/ui/copy-button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import {
  AnswerCard,
  AnswerCardBody,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type CheckoutItem = {
  id: string
  name: string
  /** Size, color or dates, in a few words. */
  detail?: string
  quantity?: number
  /** For one unit. */
  price: number
  /** A photo or an icon. */
  media?: React.ReactNode
  unavailable?: boolean
}

/** Mirrors the quote a shop returns: what is bought, from whom, and one exact total. */
type CheckoutOrder = {
  /** Changes with every new quote, so the server can refuse a payment for an old one. */
  id: string
  seller: string
  items: CheckoutItem[]
  /** Everything added to or taken off the items, such as shipping, tax or a discount below zero. */
  charges?: { label: string; amount: number }[]
  total: number
  /** ISO code. Defaults to USD. */
  currency?: string
  /** Such as "Arrives Tue 29 Dec at 14 Alder Lane". */
  delivery?: string
  /** Such as "Free returns until 28 January". */
  terms?: string
}

type CheckoutMethod = { id: string; label: string; detail?: string }

type CheckoutStatus =
  | { type: "ready" }
  /** The agent is asking the shop for the current price. */
  | { type: "checking" }
  | { type: "paying" }
  /** The bank wants to check the buyer. "content" can hold the provider's own frame. */
  | { type: "verify"; reason?: string; content?: React.ReactNode; onContinue?: () => void }
  | { type: "paid"; receipt: string; at?: string }
  | { type: "declined"; reason: string }
  | { type: "refunded"; receipt: string; note?: string }
  | { type: "cancelled" }

/** Exactly what the person agreed to. */
type CheckoutApproval = { orderId: string; seller: string; total: number; currency: string; methodId?: string }

type CheckoutCardProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    order?: CheckoutOrder
    status?: CheckoutStatus
    /** The total the person saw before, if the price has moved since then. */
    seenTotal?: number
    /** Saved ways to pay. */
    methods?: CheckoutMethod[]
    /** Your payment provider's own element. The card never asks for a card number itself. */
    payment?: React.ReactNode
    /** Set false until the provider's element says it is complete. */
    paymentReady?: boolean
    /** Who handles the payment, such as "Stripe". */
    provider?: string
    onPay?: (approval: CheckoutApproval) => void
    onCancel?: () => void
    /** Ask the shop for a new quote. */
    onRefresh?: () => void
    onRemoveItem?: (id: string) => void
  }

const NEW = "new"
const SHOWN = 3

function moneyIn(currency: string) {
  const format = new Intl.NumberFormat("en-US", { style: "currency", currency })
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2
  // Sums of prices drift in floating point, so they are compared in the smallest coin.
  return { money: (value: number) => format.format(value).replace(/^-/, "\u2212"), coins: (value: number) => Math.round(value * 10 ** digits) }
}

function ItemRow({ item, money, onRemove }: { item: CheckoutItem; money: (value: number) => string; onRemove?: () => void }) {
  const quantity = item.quantity ?? 1
  return (
    <li className="flex min-w-0 items-center gap-3 py-1.5">
      <span aria-hidden className={cn("flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-wash text-ink-3 [&_img]:size-full [&_img]:object-cover [&_svg]:size-5", item.unavailable && "opacity-50")}>
        {item.media ?? <PackageIcon />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn("text-ui font-medium wrap-anywhere", item.unavailable && "text-muted-foreground")}>{item.name}</span>
        <span className="text-caption font-medium text-muted-foreground tabular-nums">
          {item.unavailable ? "Sold out" : [item.detail, quantity > 1 && `${quantity} at ${money(item.price)}`].filter(Boolean).join(", ")}
        </span>
      </span>
      {item.unavailable && onRemove ? (
        <Button type="button" variant="secondary" size="xs" aria-label={`Remove ${item.name}`} onClick={onRemove}>Remove</Button>
      ) : (
        <span className={cn("shrink-0 text-ui font-medium tabular-nums", item.unavailable && "text-muted-foreground line-through")}>{money(item.price * quantity)}</span>
      )}
    </li>
  )
}

function Notice({ tone = "warn", title, children, action }: { tone?: "warn" | "failed"; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div role="alert" className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-wash-faint p-3 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
      <div className="flex min-w-0 flex-1 basis-52 items-start gap-2">
        {tone === "failed" ? <StatusIcon aria-hidden status="failed" className="mt-px" /> : <TriangleAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-warn" />}
        <p className="min-w-0 text-ui font-normal text-pretty">
          <span className="font-medium">{title}</span> <span className="text-ink-2">{children}</span>
        </p>
      </div>
      {action}
    </div>
  )
}

function CheckoutSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1].map((i) => (
        <div key={i} className="flex items-center gap-3 py-1.5">
          <Skeleton className="size-10 rounded-sm" />
          <Skeleton className="h-3.5 flex-1 rounded-full" />
          <Skeleton className="h-3.5 w-12 rounded-full" />
        </div>
      ))}
      <Skeleton className="h-3 w-full rounded-full" />
      <Skeleton className="h-3 w-full rounded-full" />
      <Skeleton className="h-11 w-full rounded-sm" />
      <Skeleton className="h-9 w-full rounded-full" />
    </div>
  )
}

function CheckoutCard({
  order,
  status = { type: "ready" },
  seenTotal,
  methods = [],
  payment,
  paymentReady = true,
  provider,
  onPay,
  onCancel,
  onRefresh,
  onRemoveItem,
  state = "ready",
  ...props
}: CheckoutCardProps) {
  const id = React.useId()
  const root = React.useRef<HTMLElement>(null)
  const [methodId, setMethodId] = React.useState(methods[0]?.id ?? NEW)
    // What the person has looked at. Anything else on screen has to be agreed to again.
  const currency = order?.currency ?? "USD"
  const { money, coins } = moneyIn(currency)
  const [seen, setSeen] = React.useState(order && { total: seenTotal ?? order.total, seller: order.seller, currency })
  if (order && !seen) setSeen({ total: seenTotal ?? order.total, seller: order.seller, currency })

  const before = React.useRef(status.type)
  React.useEffect(() => {
    if (before.current === status.type) return
    before.current = status.type
    if (status.type !== "paying" && status.type !== "checking" && document.activeElement === document.body) {
      root.current?.querySelector<HTMLElement>("[data-next-focus]")?.focus({ preventScroll: true })
    }
  }, [status.type])

  const items = order?.items ?? []
  const charges = order?.charges ?? []
  const missing = items.filter((item) => item.unavailable)
  const sum = [...items.map((item) => coins(item.price * (item.quantity ?? 1))), ...charges.map((charge) => coins(charge.amount))].reduce((a, b) => a + b, 0)
  const adrift = order !== undefined && missing.length === 0 && sum !== coins(order.total)
  const otherCurrency = seen !== undefined && seen.currency !== currency
  const moved = order !== undefined && seen !== undefined && (otherCurrency || coins(seen.total) !== coins(order.total))
  const was = seen && moneyIn(seen.currency).money(seen.total)
  const otherSeller = order !== undefined && seen !== undefined && seen.seller !== order.seller
  const method = methods.find((option) => option.id === methodId)
  const usesNew = payment !== undefined && method === undefined
  const type = status.type
  const over = type === "paid" || type === "refunded" || type === "cancelled"
  const busy = type === "paying" || type === "checking" || type === "verify"
  const units = items.reduce((total, item) => total + (item.quantity ?? 1), 0)

  if (order && over) {
    const paid = type !== "cancelled"
    return (
      <AnswerCard ref={root} data-status={type} {...props} state={state}>
        <AnswerCardHeader
          icon={type === "refunded" ? <Undo2Icon /> : <StatusIcon status={type === "paid" ? "done" : "cancelled"} />}
          title={type === "paid" ? `Paid ${money(order.total)}` : type === "refunded" ? `Refunded ${money(order.total)}` : "Nothing was bought"}
          source={type === "cancelled" ? `${order.seller}, ${money(order.total)} not charged` : [order.seller, type === "paid" && status.at].filter(Boolean).join(", ")}
        />
        <AnswerCardBody skeleton={<CheckoutSkeleton />}>
          {paid && (
            <div tabIndex={-1} data-next-focus className="flex min-w-0 flex-col gap-1 rounded-sm bg-wash-faint p-3 text-ui font-medium outline-none">
              <span role="status" className="sr-only">{type === "paid" ? `Paid ${money(order.total)} to ${order.seller}` : `Refunded ${money(order.total)}`}</span>
              <p className="wrap-anywhere">{items.map((item) => ((item.quantity ?? 1) > 1 ? `${item.quantity} ${item.name}` : item.name)).join(", ")}</p>
              {type === "paid" && order.delivery && <p className="text-muted-foreground">{order.delivery}</p>}
              {type === "refunded" && status.note && <p className="text-muted-foreground">{status.note}</p>}
              <p className="flex min-w-0 items-center gap-1 text-muted-foreground">
                <span className="min-w-0 truncate">Receipt <span className="font-mono text-caption">{status.receipt}</span></span>
                <CopyButton value={status.receipt} aria-label="Copy receipt number" size="icon-xs" />
              </p>
            </div>
          )}
          {type === "cancelled" && <p tabIndex={-1} data-next-focus role="status" className="text-ui font-normal text-ink-2 outline-none">You said no, so the assistant stopped here.</p>}
        </AnswerCardBody>
      </AnswerCard>
    )
  }

  const pay = () => {
    if (!order) return
    onPay?.({ orderId: order.id, seller: order.seller, total: order.total, currency, methodId: method?.id })
  }
  const rows = (list: CheckoutItem[]) => list.map((item) => <ItemRow key={item.id} item={item} money={money} onRemove={onRemoveItem && (() => onRemoveItem(item.id))} />)
  const refresh = onRefresh && (
    <Button type="button" variant="secondary" size="sm" onClick={onRefresh}>Check the price again</Button>
  )

  return (
    <AnswerCard ref={root} data-status={type} state={order || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<ShoppingBagIcon />}
        title={order ? `Buy from ${order.seller}` : "Checkout"}
        source={order ? `${units} ${units === 1 ? "item" : "items"}, ${type === "paying" ? "paying now" : "not charged yet"}` : "Shop"}
      />
      <AnswerCardBody skeleton={<CheckoutSkeleton />}>
        {order && (
          <>
            <Collapsible className="flex flex-col">
              <ul aria-label="Items" className="flex flex-col">{rows(items.slice(0, SHOWN))}</ul>
              {items.length > SHOWN && (
                <>
                  <CollapsibleContent>
                    <ul aria-label="More items" className="flex flex-col">{rows(items.slice(SHOWN))}</ul>
                  </CollapsibleContent>
                  <CollapsibleTrigger className="group/more flex min-h-7 items-center gap-1 self-start text-ui font-medium text-muted-foreground hover:text-foreground pointer-coarse:min-h-11">
                    <span className="group-data-panel-open/more:hidden">Show {items.length - SHOWN} more, {money(items.slice(SHOWN).reduce((total, item) => total + item.price * (item.quantity ?? 1), 0))}</span>
                    <span className="hidden group-data-panel-open/more:inline">Show fewer</span>
                    <ChevronDownIcon aria-hidden className="size-3.5 transition-[rotate] duration-[220ms] ease-out-soft group-data-panel-open/more:rotate-180 motion-reduce:transition-none" />
                  </CollapsibleTrigger>
                </>
              )}
            </Collapsible>
            {charges.length > 0 && (
              <dl className="flex flex-col gap-1.5 border-t border-border pt-3">
                {charges.map((charge) => (
                  <div key={charge.label} className="flex items-baseline justify-between gap-3 text-ui font-medium">
                    <dt className="min-w-0 text-muted-foreground">{charge.label}</dt>
                    <dd className="shrink-0 tabular-nums">{charge.amount === 0 ? "Free" : money(charge.amount)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {order.delivery && (
              <p className="flex items-start gap-2 text-ui font-medium">
                <TruckIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
                <span className="min-w-0">{order.delivery}</span>
              </p>
            )}

            {(methods.length > 0 || payment !== undefined) && type !== "verify" && (
              <fieldset disabled={busy} className="flex min-w-0 flex-col gap-1.5">
                <legend className="mb-1.5 text-ui font-medium">Pay with</legend>
                {methods.length > 0 && (
                  <RadioGroup value={method ? methodId : NEW} onValueChange={(value) => setMethodId(String(value))} aria-label="Pay with" className="grid-cols-1 gap-0 overflow-hidden rounded-sm shadow-ring-inset">
                    {[...methods, ...(payment !== undefined ? [{ id: NEW, label: "Another card", detail: undefined }] : [])].map((option) => (
                      <label key={option.id} htmlFor={`${id}-${option.id}`} className="flex min-h-11 cursor-pointer items-center gap-2.5 border-b border-border px-3 py-1.5 transition-[background-color] duration-[160ms] last:border-b-0 hover:bg-wash-faint motion-reduce:transition-none">
                        <RadioGroupItem id={`${id}-${option.id}`} value={option.id} />
                        <span className="flex min-w-0 flex-1 flex-col @sm/answer-card:flex-row @sm/answer-card:items-baseline @sm/answer-card:gap-3">
                          <span className="min-w-0 flex-1 truncate text-ui font-medium">{option.label}</span>
                          {option.detail && <span className="shrink-0 text-caption font-medium text-muted-foreground">{option.detail}</span>}
                        </span>
                      </label>
                    ))}
                  </RadioGroup>
                )}
                {usesNew && <div className="min-w-0">{payment}</div>}
                {provider && (
                  <p className="flex items-center gap-1.5 text-caption font-medium text-muted-foreground">
                    <ShieldCheckIcon aria-hidden className="size-3.5 shrink-0" />
                    {provider} takes the payment. The assistant never sees your card.
                  </p>
                )}
              </fieldset>
            )}

            {type === "declined" && <Notice tone="failed" title="The payment did not go through.">{status.reason}</Notice>}
            {missing.length > 0 ? (
              <Notice title={missing.length === 1 ? `${missing[0].name} is sold out.` : `${missing.length} items are sold out.`} action={refresh}>
                {onRemoveItem ? "Remove what is sold out to see a new total." : "The shop has to send a new total first."}
              </Notice>
            ) : adrift && type !== "checking" ? (
              <Notice title="These numbers do not add up." action={refresh}>
                The lines come to {money(sum / (coins(1) || 1))}, but the shop asks for {money(order.total)}.
              </Notice>
            ) : (moved || otherSeller) && type !== "checking" ? (
              <Notice title={otherSeller ? `The seller is now ${order.seller}.` : otherCurrency ? `The price is now in ${currency}.` : `The price went ${order.total > seen!.total ? "up" : "down"} by ${money(Math.abs(order.total - seen!.total))}.`}>
                {otherSeller ? `You looked at an offer from ${seen!.seller}.` : `It was ${was} when you last saw it.`}
              </Notice>
            ) : null}

            {type === "verify" ? (
              <div className="flex min-w-0 flex-col gap-3 rounded-sm bg-wash-faint p-3">
                <div role="status" className="flex items-start gap-2 text-ui font-normal">
                  <StatusIcon aria-hidden status="waiting" className="mt-px" />
                  <p className="min-w-0"><span className="font-medium">Your bank wants to check it is you.</span> <span className="text-ink-2">{status.reason}</span></p>
                </div>
                {status.content}
              </div>
            ) : null}

            <div className="flex min-w-0 flex-col gap-3 border-t border-border pt-3">
              <p className="flex items-baseline justify-between gap-3">
                <span className="text-label font-medium">Total</span>
                <span className="flex items-baseline gap-2">
                  {moved && type !== "checking" && (
                    <s className="text-ui font-medium text-muted-foreground tabular-nums"><span className="sr-only">Was </span>{was}</s>
                  )}
                  <span className={cn("text-heading font-medium tabular-nums transition-colors duration-[220ms]", (type === "checking" || missing.length > 0) && "text-muted-foreground")}>{money(order.total)}</span>
                </span>
              </p>
              <div className="flex flex-col gap-1.5 @sm/answer-card:flex-row-reverse">
                {type === "verify" ? (
                  status.onContinue && <Button type="button" data-next-focus className="@sm/answer-card:flex-1" onClick={status.onContinue}>Continue to your bank</Button>
                ) : type === "checking" ? (
                  <Button type="button" disabled className="@sm/answer-card:flex-1">Checking the price</Button>
                ) : (moved || otherSeller) && missing.length === 0 && !adrift ? (
                  <Button type="button" data-next-focus className="@sm/answer-card:flex-1" onClick={() => setSeen({ total: order.total, seller: order.seller, currency })}>
                    {otherSeller ? `Continue with ${order.seller}` : `Accept ${money(order.total)}`}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    data-next-focus
                    loading={type === "paying"}
                    disabled={missing.length > 0 || adrift || (usesNew && !paymentReady) || (!method && payment === undefined && methods.length > 0)}
                    className="@sm/answer-card:flex-1"
                    onClick={pay}
                  >
                    <CreditCardIcon data-icon="inline-start" aria-hidden />
                    {missing.length > 0 || adrift ? "Cannot pay yet" : usesNew && !paymentReady ? "Finish the payment details" : `Pay ${money(order.total)}`}
                  </Button>
                )}
                {onCancel && type !== "paying" && (
                  <Button type="button" variant="secondary" onClick={onCancel}>Do not buy</Button>
                )}
              </div>
              {order.terms && <p className="text-caption font-medium text-pretty text-muted-foreground">{order.terms}</p>}
            </div>
          </>
        )}
      </AnswerCardBody>
    </AnswerCard>
  )
}

export { CheckoutCard }
export type { CheckoutCardProps, CheckoutOrder, CheckoutItem, CheckoutMethod, CheckoutStatus, CheckoutApproval }
