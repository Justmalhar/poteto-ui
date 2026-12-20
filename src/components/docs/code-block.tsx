"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export function DocsCodeBlock({ html, code, label, className }: { html: string; code: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className={cn("overflow-hidden rounded-md bg-muted", className)}>
      <div className="flex h-10 items-center justify-between pr-1.5 pl-4">
        <span className="text-caption text-muted-foreground">{label}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={copied ? "Copied" : "Copy code"}
          onClick={() => {
            // Rejects when clipboard permission is denied; the icon simply stays as Copy.
            navigator.clipboard.writeText(code).then(() => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1600)
            }, () => {})
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </Button>
      </div>
      <div
        className="docs-code max-h-[420px] overflow-auto px-4 pb-4 font-mono text-[13px] leading-5"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
