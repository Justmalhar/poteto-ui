"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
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
  return (
    <MessageScrollerProvider autoScroll={autoScroll} defaultScrollPosition={defaultScrollPosition} scrollEdgeThreshold={threshold}>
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

function ThreadItem({ className, ...props }: React.ComponentProps<typeof MessageScrollerItem>) {
  return <MessageScrollerItem data-slot="thread-item" className={cn("flex flex-col gap-2", className)} {...props} />
}

export { Thread, ThreadItem }
export type { ThreadProps }
