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
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const readingHistory = React.useRef(false)
  const [firstAppend, setFirstAppend] = React.useState<"waiting" | "follow" | "stay">("waiting")
  const waitingForAppend = defaultScrollPosition === "start" && firstAppend === "waiting"

  React.useLayoutEffect(() => {
    const content = contentRef.current
    if (!autoScroll || !waitingForAppend || !content) return

    const turns = () => {
      const items = Array.from(content.querySelectorAll<HTMLElement>("[data-slot='thread-item'], [data-message-id]"))
      return (items.length ? items : Array.from(content.children).filter((item) => !item.hasAttribute("data-message-scroller-spacer")))
        .map((item) => item.getAttribute("data-message-id") ?? item)
    }

    let previous = turns()
    const observer = new MutationObserver(() => {
      const next = turns()
      const existing = new Set(previous)
      const last = next.findLastIndex((item) => existing.has(item))
      const appended = last < next.length - 1 && (previous.length === 0 || last >= 0)
      previous = next
      if (appended) {
        observer.disconnect()
        setFirstAppend(readingHistory.current ? "stay" : "follow")
      }
    })
    observer.observe(content, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [autoScroll, waitingForAppend])

  const updateReaderPosition = () => {
    const viewport = viewportRef.current
    if (waitingForAppend && viewport) {
      readingHistory.current = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > threshold
    }
  }

  const reduce = useReducedMotion()

  return (
    <MessageScrollerProvider autoScroll={autoScroll && !waitingForAppend} defaultScrollPosition={defaultScrollPosition} scrollEdgeThreshold={threshold}>
      {autoScroll && defaultScrollPosition === "start" && firstAppend === "follow" && <FollowFirstTurn />}
      <div data-slot="thread" className={cn("@container flex size-full min-h-0 flex-col", className)}>
        <MessageScroller className="flex-1" {...props}>
          <MessageScrollerViewport
            ref={viewportRef}
            aria-label="Conversation"
            onScroll={updateReaderPosition}
            onWheel={(event) => {
              if (event.deltaY < 0) updateReaderPosition()
            }}
          >
            <MessageScrollerContent
              ref={contentRef}
              aria-busy={streaming || undefined}
              className={cn("mx-auto w-full max-w-[720px] px-4 py-6 @3xl:px-6", contentClassName)}
            >
              {children}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton behavior={reduce ? "auto" : "smooth"} />
        </MessageScroller>
        {footer && <div className="mx-auto w-full max-w-[720px] px-4 pb-[max(env(safe-area-inset-bottom),12px)] @3xl:px-6">{footer}</div>}
      </div>
    </MessageScrollerProvider>
  )
}

function FollowFirstTurn() {
  const { scrollToEnd } = useMessageScroller()
  React.useLayoutEffect(() => {
    scrollToEnd()
  }, [scrollToEnd])
  return null
}

function ThreadItem({ className, ...props }: React.ComponentProps<typeof MessageScrollerItem>) {
  return <MessageScrollerItem data-slot="thread-item" className={cn("flex flex-col gap-2", className)} {...props} />
}

export { Thread, ThreadItem }
export type { ThreadProps }
