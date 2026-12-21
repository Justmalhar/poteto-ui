"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "@/components/ui/message-scroller"

type ThreadProps = React.ComponentProps<typeof MessageScroller> & {
  /** Keep the newest message in view while it grows. */
  autoScroll?: boolean
  /** Distance from the bottom, in px, before the thread stops following and offers the scroll button. */
  threshold?: number
  /** Where the thread opens: at the newest message (end) or the first (start), as a shared transcript does. */
  defaultScrollPosition?: React.ComponentProps<typeof MessageScrollerProvider>["defaultScrollPosition"]
  /** Marks the conversation busy for assistive tech while a reply streams. */
  streaming?: boolean
  contentClassName?: string
  /** Slot pinned under the scroll area, usually the composer. */
  footer?: React.ReactNode
}

function Thread({
  autoScroll = true,
  threshold = 80,
  defaultScrollPosition,
  streaming = false,
  className,
  contentClassName,
  footer,
  children,
  ...props
}: ThreadProps) {
  // Opened at the start, the thread follows only once a turn is added. Following from the first render
  // pins it to the end whenever the seeded turns are still shorter than the threshold while they lay out.
  const count = React.Children.count(children)
  const [seeded] = React.useState(count)
  const fromStart = defaultScrollPosition === "start"
  const added = Math.max(0, count - seeded)
  return (
    <MessageScrollerProvider autoScroll={autoScroll && (!fromStart || added > 0)} defaultScrollPosition={defaultScrollPosition} scrollEdgeThreshold={threshold}>
      {fromStart && autoScroll && <FollowAddedTurns added={added} />}
      <div data-slot="thread" className={cn("@container flex size-full min-h-0 flex-col", className)}>
        <MessageScroller className="flex-1" {...props}>
          <MessageScrollerViewport aria-label="Conversation">
            <MessageScrollerContent
              aria-busy={streaming || undefined}
              className={cn("mx-auto w-full max-w-[720px] px-4 py-6 @3xl:px-6", contentClassName)}
            >
              {children}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
        {footer && <div className="mx-auto w-full max-w-[720px] px-4 pb-[max(env(safe-area-inset-bottom),12px)] @3xl:px-6">{footer}</div>}
      </div>
    </MessageScrollerProvider>
  )
}

/** Brings the end into view as each turn is added to a thread that opened at the start. */
function FollowAddedTurns({ added }: { added: number }) {
  const { scrollToEnd } = useMessageScroller()
  const reduce = useReducedMotion()
  React.useEffect(() => {
    if (added > 0) scrollToEnd({ behavior: reduce ? "auto" : "smooth" })
  }, [added, scrollToEnd, reduce])
  return null
}

function ThreadItem({ className, ...props }: React.ComponentProps<typeof MessageScrollerItem>) {
  return <MessageScrollerItem data-slot="thread-item" className={cn("flex flex-col gap-2", className)} {...props} />
}

export { Thread, ThreadItem }
export type { ThreadProps }
