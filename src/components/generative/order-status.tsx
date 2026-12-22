"use client"

import * as React from "react"
import { CheckIcon, PackageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AnswerCard,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

const ORDER_STEPS = ["placed", "packed", "shipped", "delivered"] as const
type OrderStep = (typeof ORDER_STEPS)[number]

const STEP_LABELS: Record<OrderStep, string> = {
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
}

/** Mirrors a get_order_status tool output. */
type OrderData = {
  orderId: string
  merchant: string
  status: OrderStep
  /** Human ETA, such as "Thursday, Dec 24" or "Today by 8 PM". */
  eta?: string
  carrier?: string
  trackingNumber?: string
  /** When each reached step happened, such as { placed: "Dec 18" }. */
  timeline?: Partial<Record<OrderStep, string>>
  currency?: string
  items: { name: string; variant?: string; quantity: number; price: number; swatch?: string }[]
}

type OrderStatusProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: OrderData
    actions?: React.ReactNode
  }

function StepTrack({ status, timeline }: { status: OrderStep; timeline?: OrderData["timeline"] }) {
  const current = ORDER_STEPS.indexOf(status)
  return (
    <ol className="grid grid-cols-4" aria-label="Order progress">
      {ORDER_STEPS.map((step, i) => {
        const done = i <= current
        return (
          <li
            key={step}
            aria-current={i === current ? "step" : undefined}
            className="relative flex min-w-0 flex-col items-center gap-1.5 text-center"
          >
            {i > 0 && (
              <span aria-hidden className="absolute top-2.5 right-1/2 left-[-50%] h-0.5 -translate-y-1/2 bg-track">
                <span
                  className={cn(
                    "block h-full origin-left bg-primary transition-transform duration-[420ms] ease-fold motion-reduce:transition-none",
                    done ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </span>
            )}
            <span
              className={cn(
                "relative z-10 flex size-5 items-center justify-center rounded-full",
                done ? "bg-primary text-primary-foreground" : "bg-card shadow-[inset_0_0_0_2px_var(--color-rule)]",
                i === current && status !== "delivered" && "shadow-[0_0_0_4px_var(--color-wash-on)]"
              )}
            >
              {done && <CheckIcon aria-hidden className="size-3" strokeWidth={3} />}
            </span>
            <span className={cn("truncate text-meta font-medium @[17rem]/answer-card:text-caption", done ? "text-foreground" : "text-muted-foreground")}>
              {STEP_LABELS[step]}
              <span className="sr-only">{done ? ", done" : ", pending"}</span>
            </span>
            <span className="h-3.5 truncate text-meta font-medium text-muted-foreground">{timeline?.[step] ?? ""}</span>
          </li>
        )
      })}
    </ol>
  )
}

function OrderSkeleton() {
  return (
    <>
      <div className="flex flex-col">
        <Skeleton className="my-0.5 h-3 w-24 rounded-full" />
        <Skeleton className="my-[3px] h-5 w-44 max-w-full rounded-full" />
      </div>
      <Skeleton className="h-[62px] w-full rounded-sm" />
      <div className="flex flex-col gap-3 border-t border-border pt-4">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-sm" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-40 max-w-full rounded-full" />
              <Skeleton className="h-3 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-14 shrink-0 rounded-full" />
          </div>
        ))}
        <div className="flex items-center justify-between">
          <Skeleton className="my-[1.5px] h-3.5 w-10 rounded-full" />
          <Skeleton className="my-[1.5px] h-3.5 w-16 rounded-full" />
        </div>
      </div>
    </>
  )
}

function OrderStatus({ data, actions, state = "ready", ...props }: OrderStatusProps) {
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: data?.currency ?? "USD" }).format(n)
  const total = data?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0
  const delivered = data?.status === "delivered"
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<PackageIcon />}
        title={data ? `Order ${data.orderId}` : "Order"}
        source={data ? [data.merchant, data.carrier && data.trackingNumber && `${data.carrier} ${data.trackingNumber}`].filter(Boolean).join(", ") : "Order status"}
      />
      <AnswerCardBody skeleton={<OrderSkeleton />}>
        {data && (
          <>
            {data.eta && (
              <div className="flex flex-col">
                <span className="text-caption font-medium text-muted-foreground">{delivered ? "Delivered" : "Arriving"}</span>
                <span className={cn("text-heading font-medium", delivered ? "text-ok" : "text-foreground")}>{data.eta}</span>
              </div>
            )}
            <StepTrack status={data.status} timeline={data.timeline} />
            <ul className="flex flex-col gap-3 border-t border-border pt-4">
              {data.items.map((item) => (
                <li key={item.name} className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden
                    className="size-10 shrink-0 rounded-sm bg-wash shadow-ring-inset"
                    style={item.swatch ? { background: item.swatch } : undefined}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-ui font-medium text-foreground">{item.name}</span>
                    <span className="truncate text-caption font-medium text-muted-foreground">
                      {[item.variant, `Qty ${item.quantity}`].filter(Boolean).join(", ")}
                    </span>
                  </div>
                  <span className="shrink-0 text-ui font-medium text-foreground tabular-nums">{money(item.price * item.quantity)}</span>
                </li>
              ))}
              <li className="flex items-center justify-between text-ui font-medium">
                <span className="text-muted-foreground">Total</span>
                <span className="text-foreground tabular-nums">{money(total)}</span>
              </li>
            </ul>
          </>
        )}
      </AnswerCardBody>
      {actions && <AnswerCardFooter>{actions}</AnswerCardFooter>}
    </AnswerCard>
  )
}

export { OrderStatus, ORDER_STEPS }
export type { OrderStatusProps, OrderData, OrderStep }
