"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { InfoIcon, MessageSquarePlusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { Composer } from "@/components/ai/composer"
import { MarkdownText } from "@/components/ai/markdown-text"
import { Message } from "@/components/ai/message"
import { MessageActions } from "@/components/ai/message-actions"
import { Sources } from "@/components/ai/sources"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "@/components/ui/message-scroller"
import { ThreadItem } from "@/components/ai/thread"
import { ChatTurns } from "@/components/templates/chat-turns"
import { SHARED_CONVERSATION, type SharedConversationData } from "@/components/templates/shared-conversation-data"
import { SharedConversationHeader } from "@/components/templates/shared-conversation-header"
import { useScriptedChat } from "@/components/templates/use-scripted-chat"

/** The page opens at the top, so each message you send brings the end of the thread into view. */
function FollowNewTurns({ count }: { count: number }) {
  const { scrollToEnd } = useMessageScroller()
  const reduce = useReducedMotion()
  React.useEffect(() => {
    if (count > 0) scrollToEnd({ behavior: reduce ? "auto" : "smooth" })
  }, [count, scrollToEnd, reduce])
  return null
}

type SharedConversationProps = React.ComponentProps<"div"> & {
  conversation?: SharedConversationData
}

function SharedConversation({ conversation = SHARED_CONVERSATION, className, ...props }: SharedConversationProps) {
  const reduce = useReducedMotion()
  const [toasts] = React.useState(createToastManager)
  const [toastSlot, setToastSlot] = React.useState<HTMLDivElement | null>(null)
  const [continuing, setContinuing] = React.useState(false)
  const chat = useScriptedChat({ model: "Poteto Large" })

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(conversation.link)
      toasts.add({
        title: "Link copied",
        description: conversation.link,
        type: "success",
      })
    } catch {
      toasts.add({
        title: "Could not copy the link",
        description: conversation.link,
        type: "error",
      })
    }
  }

  const report = () =>
    toasts.add({
      title: "Thanks for the report",
      description: "We review reported conversations within a day.",
      type: "info",
    })

  const footer = (
    <div className="relative">
      <div ref={setToastSlot} className="absolute inset-x-0 bottom-full" />
      {continuing ? (
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduce ? 0.16 : 0.26,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <Composer autoFocus status={chat.busy ? "streaming" : "idle"} onSubmit={chat.send} onStop={chat.stop} placeholder="Ask a follow-up" />
        </motion.div>
      ) : (
        <div className="glass flex items-center justify-center gap-3 rounded-full p-1.5 shadow-ring @md:justify-between @md:pl-4">
          <span className="hidden min-w-0 truncate text-ui text-muted-foreground @md:block">
            Pick up where {conversation.sharedBy.name.split(" ")[0]} left off
          </span>
          <Button onClick={() => setContinuing(true)} className="flex-1 @md:flex-none">
            <MessageSquarePlusIcon aria-hidden data-icon="inline-start" />
            Continue this conversation
          </Button>
        </div>
      )}
    </div>
  )

  return (
    <Toaster toastManager={toasts} contained container={toastSlot}>
      <div data-slot="shared-conversation" className={cn("@container flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
        <SharedConversationHeader conversation={conversation} onCopyLink={copyLink} onReport={report} />
        {/* Thread's layout, but a shared page opens at the top of the transcript, not the last message. */}
        <MessageScrollerProvider autoScroll={continuing} defaultScrollPosition="start" scrollEdgeThreshold={80}>
          <FollowNewTurns count={chat.turns.length} />
          <MessageScroller className="min-h-0 flex-1">
            <MessageScrollerViewport aria-label="Conversation">
              <MessageScrollerContent aria-busy={chat.busy || undefined} className="mx-auto w-full max-w-[720px] px-4 py-6 @2xl:px-6">
                <ThreadItem messageId="notice">
                  <p className="text-center text-caption text-balance text-muted-foreground">
                    <InfoIcon aria-hidden className="me-1.5 inline size-3.5 align-[-3px] text-ink-3" />
                    This is a copy of a conversation. Your replies stay private to you.
                  </p>
                </ThreadItem>
                {conversation.turns.map((turn) =>
                  turn.role === "user" ? (
                    <ThreadItem key={turn.id} messageId={turn.id}>
                      <Message role="user" animate={false}>
                        {turn.text}
                      </Message>
                    </ThreadItem>
                  ) : (
                    <ThreadItem key={turn.id} messageId={turn.id}>
                      <Message
                        role="assistant"
                        footer={
                          <MessageActions content={turn.markdown}>
                            <span className="ms-1.5 truncate text-caption text-muted-foreground">{turn.model}</span>
                          </MessageActions>
                        }
                      >
                        <div className="flex min-w-0 flex-col gap-3">
                          <MarkdownText text={turn.markdown} />
                          {turn.sources && <Sources sources={turn.sources} />}
                        </div>
                      </Message>
                    </ThreadItem>
                  ),
                )}
                <ChatTurns
                  turns={chat.turns}
                  thinking={chat.thinking}
                  onResume={chat.resume}
                  onRegenerate={chat.regenerate}
                  onSelectVersion={chat.selectVersion}
                />
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
          <div className="mx-auto w-full max-w-[720px] px-4 pb-[max(env(safe-area-inset-bottom),12px)] @2xl:px-6">{footer}</div>
        </MessageScrollerProvider>
      </div>
    </Toaster>
  )
}

export { SharedConversation }
export type { SharedConversationProps }
