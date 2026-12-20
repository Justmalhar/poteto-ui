"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export const INSTALL = "bunx --bun shadcn@latest add @poteto/chat-starter"

export function InstallCommand({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <div className={cn("flex h-11 w-full max-w-md min-w-0 items-center gap-2 rounded-full bg-card pr-1.5 pl-4 shadow-ring", className)}>
      <span aria-hidden className="font-mono text-caption text-ink-52 select-none">$</span>
      <code className="no-scrollbar min-w-0 flex-1 overflow-x-auto font-mono text-caption whitespace-nowrap text-foreground">{INSTALL}</code>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy install command"}
        // Rejects when clipboard permission is denied; the icon simply stays as Copy.
        onClick={() => navigator.clipboard.writeText(INSTALL).then(() => setCopied(true), () => {})}
        className="press focus-ring hit-area grid size-8 shrink-0 place-items-center rounded-full text-ink-3 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? "check" : "copy"}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.16 }}
            className="grid place-items-center"
          >
            {copied ? <CheckIcon className="size-4 text-ok" /> : <CopyIcon className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Install command copied" : ""}</span>
    </div>
  )
}
