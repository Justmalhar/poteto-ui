"use client"

import { CopyButton } from "@/components/ui/copy-button"

const MARKDOWN = "## Churn in Q3\n\n- 41 accounts left, down from 58\n- 17 of them named setup time\n"

const load = (fail: boolean) => () =>
  new Promise<string>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("Export timed out")) : resolve(MARKDOWN)), 900))

export default function CopyButtonFetched() {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-3 rounded-lg bg-card p-4 shadow-ring">
      <div>
        <p className="text-title font-medium">Churn in Q3</p>
        <p className="text-ui text-muted-foreground">The text is fetched when you press.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton variant="secondary" value={load(false)}>Copy as Markdown</CopyButton>
        <CopyButton variant="secondary" value={load(true)}>Copy a failed export</CopyButton>
      </div>
    </div>
  )
}
