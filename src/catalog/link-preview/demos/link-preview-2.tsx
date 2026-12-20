"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LinkPreview } from "@/components/ai/link-preview"

export default function LinkPreviewLoading() {
  const [loading, setLoading] = React.useState(true)
  const [run, setRun] = React.useState(0)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 1600)
    return () => window.clearTimeout(timer)
  }, [run])

  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <LinkPreview
        url="https://www.rfc-editor.org/rfc/rfc9110"
        title="RFC 9110: HTTP Semantics"
        description="Defines the overall architecture of HTTP, the methods, status codes and header fields shared by every version of the protocol."
        loading={loading}
      />
      <LinkPreview
        url="https://github.com/vercel/next.js/discussions/76134"
        title="Cache Components feedback thread"
        description="Share what broke, what got faster, and which APIs you want before cacheComponents leaves beta."
        image="linear-gradient(160deg, var(--chart-5), var(--chart-1))"
        loading={loading}
      />
      <Button variant="secondary" size="sm" className="mt-1 self-start" onClick={() => {
          setLoading(true)
          setRun((r) => r + 1)
        }}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Reload
      </Button>
    </div>
  )
}
