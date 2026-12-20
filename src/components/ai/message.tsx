"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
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
  const reduce = useReducedMotion()
  const user = role === "user"
  return (
    <MessageRoot data-role={role} align={user ? "end" : "start"} className={cn("@container", className)} {...props}>
      {!user && avatar && <MessageAvatar className="mt-0.5 hidden @lg:flex">{avatar}</MessageAvatar>}
      <MessageContent>
        {user ? (
          <motion.div
            className="flex w-full justify-end"
            initial={animate && !reduce ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, ease: [0.24, 1.34, 0.38, 1] }}
          >
            <Bubble variant="muted" align="end">
              <BubbleContent className="whitespace-pre-wrap">{children}</BubbleContent>
            </Bubble>
          </motion.div>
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
