"use client"

import { useEffect, useRef, useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export function DocsCodeBlock({ html, code, label, className }: { html: string; code: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <div className={cn("overflow-hidden rounded-md bg-muted has-[pre:focus-visible]:shadow-focus", className)}>
      <div className="flex h-10 items-center justify-between pr-1.5 pl-4">
        <span className="text-caption text-ink-3">{label}</span>
        <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={copied ? "Copied" : "Copy code"}
          onClick={() => {
            // navigator.clipboard is undefined on insecure origins and rejects when permission is denied; the icon then stays as Copy.
            navigator.clipboard?.writeText(code).then(() => {
              clearTimeout(timer.current)
              setCopied(true)
              timer.current = setTimeout(() => setCopied(false), 1600)
            }, () => {})
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </Button>
      </div>
      <div
        className="docs-code max-h-[420px] overflow-auto px-4 pb-4 font-mono text-[13px] leading-5 [&_pre]:outline-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
