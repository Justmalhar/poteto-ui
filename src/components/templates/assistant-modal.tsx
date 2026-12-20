"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronDownIcon, MessageCircleIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useStreamedChat } from "@/components/templates/assistant-modal-chat"
import { useNarrow } from "@/components/templates/use-narrow"
import { AGENT, QUICK_REPLIES, greetingTurns, supportReply } from "@/components/templates/assistant-modal-data"
import { AssistantModalHost } from "@/components/templates/assistant-modal-host"
import { AssistantModalWindow, type View } from "@/components/templates/assistant-modal-window"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const TEASER_DELAY_MS = 1400

type AssistantModalProps = React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  quickReplies?: string[]
}

function AssistantModal({ defaultOpen = false, quickReplies = QUICK_REPLIES, className, ...props }: AssistantModalProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const launcherRef = React.useRef<HTMLButtonElement>(null)
  const narrow = useNarrow(rootRef, 448)
  const [open, setOpen] = React.useState(defaultOpen)
  const [seen, setSeen] = React.useState(defaultOpen)
  const [teaser, setTeaser] = React.useState(false)
  const [view, setView] = React.useState<View>("chat")
  const chat = useStreamedChat(supportReply, greetingTurns())

  React.useEffect(() => {
    if (seen) return
    const timer = setTimeout(() => setTeaser(true), TEASER_DELAY_MS)
    return () => clearTimeout(timer)
  }, [seen])

  const [focusComposer, setFocusComposer] = React.useState(false)
  const show = () => {
    setFocusComposer(true)
    setOpen(true)
    setSeen(true)
    setTeaser(false)
  }

  const close = () => setOpen(false)

  // Runs after the launcher is visible again, which it is not while the window is full-bleed.
  React.useEffect(() => {
    if (!open && seen) launcherRef.current?.focus()
  }, [open, seen])

  return (
    <div
      ref={rootRef}
      data-slot="assistant-modal"
      data-state={open ? "open" : "closed"}
      className={cn("@container relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)}
      {...props}
    >
      <AssistantModalHost inert={open && narrow} />

      <AnimatePresence>
        {teaser && !open && (
          <motion.div
            key="teaser"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            transition={reduce ? { duration: 0.16 } : SNAPPY}
            style={{ transformOrigin: "bottom right" }}
            className="absolute right-4 bottom-22 z-10 flex max-w-[calc(100%-2rem)] items-start gap-1 rounded-lg bg-popover [--card:var(--popover)] p-1 shadow-float"
          >
            <button type="button" onClick={show} className="focus-ring min-w-0 rounded-md px-2.5 py-2 text-left">
              <span className="block text-caption text-muted-foreground">{AGENT.name} from {AGENT.team}</span>
              <span className="block text-ui font-medium text-foreground">Questions about your invoice? I can help.</span>
            </button>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setTeaser(false)}
              className="focus-ring hit-area flex size-6 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground"
            >
              <XIcon aria-hidden className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            key="window"
            role="dialog"
            aria-label={`Chat with ${AGENT.name}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0.16 } } : { opacity: 0, y: 10, scale: 0.97, transition: { duration: 0.16 } }}
            transition={reduce ? { duration: 0.16 } : SNAPPY}
            style={{ transformOrigin: "bottom right" }}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || event.defaultPrevented) return
              event.preventDefault()
              close()
            }}
            className="absolute inset-0 z-20 flex flex-col overflow-hidden bg-popover [--card:var(--popover)] @md:inset-auto @md:right-4 @md:bottom-22 @md:h-[min(600px,calc(100%-7rem))] @md:w-[380px] @md:rounded-xl @md:shadow-float"
          >
            <AssistantModalWindow
              chat={chat}
              autoFocus={focusComposer}
              quickReplies={quickReplies}
              view={view}
              onViewChange={setView}
              onMinimize={close}
              onNewChat={() => {
                chat.load(greetingTurns())
                setView("chat")
              }}
              onOpenPast={(conversation) => {
                chat.load(conversation.turns)
                setView("chat")
              }}
            />
          </motion.section>
        )}
      </AnimatePresence>

      <button
        ref={launcherRef}
        type="button"
        aria-label={open ? "Close chat" : seen ? `Chat with ${AGENT.name}` : `Chat with ${AGENT.name}, 1 unread message`}
        aria-expanded={open}
        onClick={() => (open ? close() : show())}
        className={cn(
          "focus-ring press absolute right-4 bottom-4 z-30 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-float transition-[scale,background-color] duration-[160ms] ease-out-soft hover:bg-ink-76",
          open && "@max-md:hidden"
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={open ? "close" : "open"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: open ? -90 : 90, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: open ? 90 : -90, scale: 0.6 }}
            transition={reduce ? { duration: 0.16 } : SNAPPY}
            className="flex"
          >
            {open ? <ChevronDownIcon aria-hidden className="size-6" /> : <MessageCircleIcon aria-hidden className="size-6" />}
          </motion.span>
        </AnimatePresence>
        {!seen && (
          <span aria-hidden className="absolute top-0.5 right-0.5 size-3.5 rounded-full bg-destructive shadow-[0_0_0_2px_var(--background)]" />
        )}
      </button>
    </div>
  )
}

export { AssistantModal }
export type { AssistantModalProps }
