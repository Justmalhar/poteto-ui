"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { Kbd } from "@/components/ui/kbd"
import type { Source } from "@/components/ai/sources"
import { useStreamedChat } from "@/components/templates/assistant-modal-chat"
import { AskAiPaletteChat } from "@/components/templates/ask-ai-palette-chat"
import { PAGES, RECENT_QUESTIONS, docsAnswer } from "@/components/templates/ask-ai-palette-data"
import { AskAiPaletteHost, DocArticle } from "@/components/templates/ask-ai-palette-host"
import { TemplateDialogPopup } from "@/components/templates/template-dialog-popup"
import { AnswerView, SearchView } from "@/components/templates/ask-ai-palette-panel"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const BASE_URL = "https://api.northwind.dev/v1"

// The platform never changes after load; the server renders the Mac label and the client corrects it.
const subscribeNever = () => () => {}
const platformShortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K")

type AskAiPaletteProps = React.ComponentProps<"div"> & {
  defaultPage?: string
  recentQuestions?: string[]
}

function AskAiPalette({ defaultPage = "webhooks", recentQuestions = RECENT_QUESTIONS, className, ...props }: AskAiPaletteProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLButtonElement>(null)
  const hovered = React.useRef(false)
  const openerRef = React.useRef<HTMLElement>(null)
  const [open, setOpen] = React.useState(false)
  const [mode, setMode] = React.useState<"search" | "answer">("search")
  const [query, setQuery] = React.useState("")
  const [page, setPage] = React.useState(defaultPage)
  const [recents, setRecents] = React.useState(recentQuestions)
  const shortcut = React.useSyncExternalStore(subscribeNever, platformShortcut, () => "⌘K")
  const chat = useStreamedChat<Source[]>(docsAnswer)

  const lastUser = chat.turns.findLastIndex((turn) => turn.role === "user")
  const question = chat.turns[lastUser]?.text ?? ""
  const answer = chat.turns[lastUser + 1]

  const show = React.useCallback(() => {
    const active = document.activeElement
    openerRef.current = active instanceof HTMLElement && active !== document.body ? active : searchRef.current
    setMode("search")
    setQuery("")
    setOpen(true)
  }, [])
  const close = () => setOpen(false)

  // Cmd+K belongs to this template only while the pointer or focus is inside it, so the host page keeps its own palette.
  // The capture listener runs before any window listener and stops it.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return
      if (!hovered.current && !rootRef.current?.contains(document.activeElement)) return
      event.preventDefault()
      event.stopPropagation()
      if (open) close()
      else show()
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [open, show])

  const ask = (text: string) => {
    chat.send(text, undefined, true)
    setMode("answer")
    setRecents((prev) => [text, ...prev.filter((q) => q !== text)].slice(0, 4))
  }

  const navigate = (id: string) => {
    setPage(id)
    close()
  }

  const action = (id: string) => {
    if (id === "copy-url") {
      navigator.clipboard?.writeText(BASE_URL).catch(() => {})
      close()
    } else navigate(id)
  }

  const current = PAGES.find((p) => p.id === page)

  return (
    <div
      ref={rootRef}
      data-slot="ask-ai-palette"
      data-state={open ? "open" : "closed"}
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
      className={cn("@container relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)}
      {...props}
    >
      <AskAiPaletteHost current={page} onNavigate={setPage} onSearch={show} searchRef={searchRef} shortcut={shortcut} inert={open}>
        {page === "chat" || !current ? (
          <AskAiPaletteChat chat={chat} onNewChat={() => chat.load([])} />
        ) : (
          <DocArticle page={current} />
        )}
      </AskAiPaletteHost>

      <Dialog.Root open={open} onOpenChange={setOpen} modal="trap-focus" disablePointerDismissal>
        <Dialog.Portal keepMounted container={rootRef}>
          <AnimatePresence>
            {open && (
              <motion.div
                key="palette"
                className="absolute inset-0 z-20 flex items-start justify-center p-3 @md:pt-[9%]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.16 } }}
                transition={{ duration: 0.16 }}
              >
                <div aria-hidden onClick={close} className="absolute inset-0 bg-black/32" />
                <TemplateDialogPopup
                  render={
                    <motion.div
                      initial={reduce ? false : { opacity: 0, scale: 0.97, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.98, transition: { duration: 0.16 } }}
                      transition={SNAPPY}
                    />
                  }
                  initialFocus={false}
                  finalFocus={() => openerRef.current?.isConnected ? openerRef.current : searchRef.current}
                  aria-modal
                  aria-label={mode === "search" ? "Search docs or ask AI" : "AI answer"}
                  className="relative flex max-h-full w-full max-w-[640px] flex-col overflow-hidden rounded-lg bg-popover [--card:var(--popover)] text-popover-foreground shadow-float"
                >
                  <Dialog.Close className="sr-only" tabIndex={-1}>Close search</Dialog.Close>
                  {mode === "search" ? (
                    <>
                      <SearchView query={query} onQueryChange={setQuery} recents={recents} onAsk={ask} onNavigate={navigate} onAction={action} />
                      <div className="hidden shrink-0 items-center gap-3 px-4 py-2 text-caption text-muted-foreground shadow-[inset_0_1px_0_var(--border)] @md:flex">
                        <span className="flex items-center gap-1">
                          <Kbd>↑</Kbd>
                          <Kbd>↓</Kbd> to move
                        </span>
                        <span className="flex items-center gap-1">
                          <Kbd>↵</Kbd> to choose
                        </span>
                        <span className="ml-auto flex items-center gap-1">
                          <Kbd>esc</Kbd> to close
                        </span>
                      </div>
                    </>
                  ) : (
                    <AnswerView
                      key={question}
                      question={question}
                      answer={answer?.role === "assistant" ? answer : undefined}
                      thinking={chat.thinking}
                      onBack={() => {
                        setQuery(question)
                        setMode("search")
                      }}
                      onAsk={ask}
                      onContinue={() => navigate("chat")}
                    />
                  )}
                </TemplateDialogPopup>
              </motion.div>
            )}
          </AnimatePresence>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}

export { AskAiPalette }
export type { AskAiPaletteProps }
