"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const bannerVariants = cva("group/banner relative w-full bg-(--banner-slab) text-ui text-foreground", {
  variants: {
    variant: {
      default: "[--banner-slab:color-mix(in_srgb,var(--foreground)_6%,var(--card))]",
      destructive: "[--banner-slab:color-mix(in_srgb,var(--destructive)_12%,var(--card))] [--banner-icon:var(--destructive)]",
      warn: "[--banner-slab:color-mix(in_srgb,var(--pt-warn)_16%,var(--card))] [--banner-icon:var(--pt-warn)]",
      ok: "[--banner-slab:color-mix(in_srgb,var(--pt-ok)_12%,var(--card))] [--banner-icon:var(--pt-ok)]",
    },
  },
  defaultVariants: { variant: "default" },
})

type BannerVariant = NonNullable<VariantProps<typeof bannerVariants>["variant"]>

type BannerContent = {
  variant?: BannerVariant
  icon?: React.ReactNode
  /** The few words that matter most. */
  title?: React.ReactNode
  /** One button or link. Buttons fit best at size xs. */
  action?: React.ReactNode
  /** The rest of the line. */
  children?: React.ReactNode
}

type BannerProps = Omit<React.ComponentProps<"div">, "title" | "children"> &
  BannerContent & {
    open?: boolean
    /** Shows the close button. Store the answer here, so the banner stays away. */
    onDismiss?: () => void
    /** "status" is read out when it appears. "alert" interrupts, so keep it for an outage that has just started. */
    announce?: "off" | "status" | "alert"
    /** What this strip is called in a list of landmarks. */
    label?: string
  }

function Line({ icon, title, action, children, className, ...props }: Omit<BannerContent, "variant"> & Omit<React.ComponentProps<"div">, "title">) {
  return (
    <div
      className={cn("flex min-h-10 flex-wrap items-center justify-start gap-x-3 gap-y-1.5 py-2 @2xl/banner:justify-center", className)}
      {...props}
    >
      <p className="flex min-w-0 items-start gap-2 text-pretty">
        {icon && <span aria-hidden className="mt-px shrink-0 text-(--banner-icon,var(--color-ink-3)) [&_svg]:size-4">{icon}</span>}
        <span className="min-w-0 wrap-break-word">
          {title && <span className="font-medium">{title}</span>}
          {title && children ? " " : null}
          {children}
        </span>
      </p>
      {/* Buttons mix their wash into the strip, not into the page. */}
      {action && <span className={cn("shrink-0 [--card:var(--banner-slab)]", icon && "ms-6 @2xl/banner:ms-0")}>{action}</span>}
    </div>
  )
}

/** Folds shut and open. It never animates on the first paint, so the page does not move while it loads. */
function Fold({ open, children, className, ...props }: React.ComponentProps<"div"> & { open: boolean }) {
  return (
    <div
      data-closed={!open || undefined}
      inert={!open}
      className="grid grid-rows-[1fr] transition-[grid-template-rows,visibility] duration-[260ms] ease-out-soft data-closed:invisible data-closed:grid-rows-[0fr] motion-reduce:transition-none"
    >
      <div className="min-h-0 overflow-hidden">
        <div className={className} {...props}>
          {children}
        </div>
      </div>
    </div>
  )
}

function Dismiss({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={onClick} className="text-ink-3 [--card:var(--banner-slab)] hover:text-foreground">
      <XIcon aria-hidden />
    </Button>
  )
}

function Banner({ variant = "default", open: openProp, onDismiss, announce = "off", label = "Announcement", icon, title, action, children, className, ...props }: BannerProps) {
  const [dismissed, setDismissed] = React.useState(false)
  return (
    <Fold
      open={openProp ?? !dismissed}
      data-slot="banner"
      data-variant={variant}
      role="region"
      aria-label={label}
      className={cn(bannerVariants({ variant }), "@container/banner", className)}
      {...props}
    >
      <div role={announce === "off" ? undefined : announce} className={cn("px-4", onDismiss && "pe-12 @2xl/banner:ps-12")}>
        <Line icon={icon} title={title} action={action}>{children}</Line>
      </div>
      {onDismiss && (
        <div className="absolute end-2 top-1.5">
          <Dismiss
            onClick={() => {
              setDismissed(true)
              onDismiss()
            }}
          />
        </div>
      )}
    </Fold>
  )
}

type BannerItem = BannerContent & {
  id: string
  /** Set to false for something that has to stay, such as a read only mode. */
  dismissible?: boolean
}

type BannerQueueProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Leave out what was dismissed before. The most urgent shows first. */
  items: BannerItem[]
  onDismiss?: (id: string) => void
  label?: string
}

const URGENCY: BannerVariant[] = ["destructive", "warn", "default", "ok"]
const urgency = (item: BannerItem) => URGENCY.indexOf(item.variant ?? "default")

function BannerQueue({ items, onDismiss, label = "Announcements", className, ...props }: BannerQueueProps) {
  const queue = [...items].sort((a, b) => urgency(a) - urgency(b))
  const [chosen, setChosen] = React.useState<string>()
  const [turned, setTurned] = React.useState(false)
  const at = Math.max(0, queue.findIndex((item) => item.id === chosen))
  // Holds the last one while the strip folds away.
  const [last, setLast] = React.useState(queue)
  if (queue.length && (queue.length !== last.length || queue.some((item, i) => item !== last[i]))) setLast(queue)
  const shown = queue.length ? queue : last
  const current = shown[Math.min(at, shown.length - 1)]
  if (!current) return null

  const turn = (step: number) => {
    setChosen(shown[(at + step + shown.length) % shown.length].id)
    setTurned(true)
  }
  const many = shown.length > 1

  return (
    <Fold
      open={queue.length > 0}
      data-slot="banner-queue"
      data-variant={current.variant ?? "default"}
      role="region"
      aria-label={label}
      className={cn(bannerVariants({ variant: current.variant }), "@container/banner transition-[background-color] duration-[220ms]", className)}
      {...props}
    >
      <div className="relative ps-4 pe-4 @2xl/banner:flex @2xl/banner:gap-2 @2xl/banner:pe-2">
        {/* Every line shares one cell, so the strip keeps the height of the tallest and the page never moves. */}
        <div role={turned ? "status" : undefined} className="grid min-w-0 *:col-start-1 *:row-start-1 @2xl/banner:flex-1">
          {shown.map(({ id, icon, title, action, children }) => (
            <Line
              key={id}
              icon={icon}
              title={title}
              action={action}
              inert={id !== current.id}
              // Narrow, the last row holds the action on one side and the arrows on the other.
              className={cn("content-between transition-[opacity,visibility] duration-[160ms] @max-2xl/banner:*:first:basis-full @2xl/banner:content-center @2xl/banner:justify-start", !action && "@max-2xl/banner:content-start @max-2xl/banner:pb-9", id !== current.id && "invisible opacity-0")}
            >
              {children}
            </Line>
          ))}
        </div>
        <div className="absolute end-2 bottom-1.5 flex h-7 shrink-0 items-center gap-0.5 @2xl/banner:static @2xl/banner:h-10 [--card:var(--banner-slab)]">
          {many && (
            <>
              <Button variant="ghost" size="icon-sm" aria-label="Previous announcement" onClick={() => turn(-1)}><ChevronLeftIcon aria-hidden /></Button>
              <span className="min-w-9 text-center text-caption font-medium whitespace-nowrap tabular-nums">{at + 1} of {shown.length}</span>
              <Button variant="ghost" size="icon-sm" aria-label="Next announcement" onClick={() => turn(1)}><ChevronRightIcon aria-hidden /></Button>
            </>
          )}
          {onDismiss && (
            <span className={cn(current.dismissible === false && "invisible")}>
              <Dismiss
                onClick={() => {
                  setChosen(shown[at + 1]?.id)
                  setTurned(true)
                  onDismiss(current.id)
                }}
              />
            </span>
          )}
        </div>
      </div>
    </Fold>
  )
}

export { Banner, BannerQueue, bannerVariants }
export type { BannerItem, BannerProps, BannerQueueProps, BannerVariant }
