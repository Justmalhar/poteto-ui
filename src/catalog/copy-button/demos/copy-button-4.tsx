"use client"

import { CopyButton } from "@/components/ui/copy-button"

const COMMAND = "npx marlow login --workspace northwind"

const refuse = () => Promise.reject(new Error("Clipboard blocked"))

export default function CopyButtonBlocked() {
  return (
    <div className="flex w-full max-w-[400px] items-center gap-2 rounded-md bg-card py-2 pr-2 pl-4 shadow-ring">
      <code className="min-w-0 flex-1 truncate font-mono text-caption">{COMMAND}</code>
      <CopyButton value={COMMAND} write={refuse} variant="secondary">Copy</CopyButton>
    </div>
  )
}
