"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import {
  Message as MessageRoot,
  MessageAvatar,
  MessageContent,
  MessageFooter,
} from "@/components/ui/message"

type MessageProps = Omit<React.ComponentProps<typeof MessageRoot>, "align"> & {
  role: "user" | "assistant"
  avatar?: React.ReactNode
  footer?: React.ReactNode
  animate?: boolean
}

function Message({ role, avatar, footer, animate = true, className, children, ...props }: MessageProps) {
  const user = role === "user"
  return (
    <MessageRoot data-role={role} align={user ? "end" : "start"} className={cn("@container", className)} {...props}>
      {!user && avatar && <MessageAvatar className="mt-0.5 hidden @lg:flex">{avatar}</MessageAvatar>}
      <MessageContent>
        {user ? (
          <div
            className={cn(
              "flex w-full justify-end",
              animate && "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-[260ms] motion-safe:ease-pop"
            )}
          >
            <Bubble variant="muted" align="end">
              <BubbleContent className="whitespace-pre-wrap">{children}</BubbleContent>
            </Bubble>
          </div>
        ) : (
          <div data-slot="message-prose" className="min-w-0 text-prose font-normal text-foreground">
            {children}
          </div>
        )}
        {footer && <MessageFooter className="px-0">{footer}</MessageFooter>}
      </MessageContent>
    </MessageRoot>
  )
}

export { Message }
export type { MessageProps }
