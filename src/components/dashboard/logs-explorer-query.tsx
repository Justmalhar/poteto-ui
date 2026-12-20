"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { SearchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { parseQuery, type LogQueryToken } from "@/components/dashboard/logs-explorer-data"

const POP = { type: "spring", stiffness: 500, damping: 34, mass: 0.6 } as const

type LogsExplorerQueryProps = {
  tokens: LogQueryToken[]
  onTokensChange: (tokens: LogQueryToken[]) => void
  className?: string
}

/** A search field that turns each `key:value` or word into a removable chip on Space or Enter. */
function LogsExplorerQuery({ tokens, onTokensChange, className }: LogsExplorerQueryProps) {
  const reduce = useReducedMotion()
  const [draft, setDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const hintId = React.useId()

  const commit = (text: string) => {
    const next = parseQuery(text)
    if (next.length) onTokensChange([...tokens, ...next])
    setDraft("")
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === " ") && draft.trim()) {
      e.preventDefault()
      commit(draft)
    } else if (e.key === "Backspace" && !draft && tokens.length) {
      e.preventDefault()
      const last = tokens.at(-1)!
      onTokensChange(tokens.slice(0, -1))
      setDraft(last.key ? `${last.key}:${last.value}` : last.value)
    } else if (e.key === "Escape" && draft) {
      setDraft("")
    }
  }

  return (
    <div
      role="search"
      onClick={(e) => e.target === e.currentTarget && inputRef.current?.focus()}
      className={cn(
        "flex min-h-9 w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 rounded-sm bg-card py-1 pr-1 pl-2.5 shadow-ring transition-shadow duration-[160ms] has-[input:focus-visible]:shadow-[0_0_0_1px_var(--ring)] motion-reduce:transition-none",
        className,
      )}
    >
      <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
      <AnimatePresence initial={false} mode="popLayout">
        {tokens.map((t, i) => (
          <motion.span
            key={`${t.key ?? ""}:${t.value}:${i}`}
            layout={!reduce}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.9, transition: { duration: reduce ? 0 : 0.12 } }}
            transition={reduce ? { duration: 0 } : POP}
            className="inline-flex h-6 max-w-full min-w-0 items-center gap-0.5 rounded-full bg-wash pr-0.5 pl-2.5 font-mono text-caption"
          >
            {t.key && <span className="shrink-0 text-muted-foreground">{t.key}:</span>}
            <span className="min-w-0 truncate font-medium">{t.value}</span>
            <button
              type="button"
              onClick={() => onTokensChange(tokens.filter((_, j) => j !== i))}
              aria-label={`Remove ${t.key ? `${t.key} ${t.value}` : t.value}`}
              className="focus-ring relative ml-0.5 grid size-5 shrink-0 place-items-center rounded-full text-ink-3 outline-none transition-[background-color,color,scale] duration-[160ms] after:absolute after:-inset-2 hover:bg-wash-on hover:text-foreground active:scale-[0.96]"
            >
              <XIcon aria-hidden className="size-3" />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        ref={inputRef}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => draft.trim() && commit(draft)}
        aria-label="Filter requests"
        aria-describedby={hintId}
        placeholder={tokens.length ? "Add a filter" : "Filter, like model:large status:429"}
        spellCheck={false}
        autoComplete="off"
        className="h-7 min-w-32 flex-1 bg-transparent font-mono text-caption outline-none placeholder:font-sans placeholder:text-ui placeholder:text-muted-foreground"
      />
      {tokens.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onTokensChange([])
            inputRef.current?.focus()
          }}
          className="focus-ring h-7 shrink-0 rounded-full px-2.5 text-caption text-muted-foreground outline-none transition-[background-color,color,scale] duration-[160ms] hover:bg-wash hover:text-foreground active:scale-[0.96]"
        >
          Clear
        </button>
      )}
      <span id={hintId} className="sr-only">
        Type a word or a key and value such as model:large, status:429, route:/v1/messages or level:error, then press Space or Enter. Backspace edits the last filter.
      </span>
    </div>
  )
}

export { LogsExplorerQuery }
