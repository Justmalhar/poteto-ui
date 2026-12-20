"use client"

import { useState } from "react"
import { CodeIcon, EyeIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { DocsCodeBlock } from "./code-block"
import { Demo } from "./demo"

export function DemoCell({ index, id, title, description, html, code, surface = "stage" }: { index: number; id: string; title: string; description: string; html: string; code: string; surface?: "stage" | "card" }) {
  const [showCode, setShowCode] = useState(false)
  return (
    <section id={id.split("/")[1]} className="flex scroll-mt-20 flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      <header className="flex items-start justify-between gap-3 p-5 pb-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-label font-medium">
            <span className="text-muted-foreground tabular-nums">{index + 1}</span> {title}
          </h3>
          <p className="text-ui text-muted-foreground">{description}</p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-pressed={showCode} aria-label={showCode ? "Show preview" : "Show code"} onClick={() => setShowCode((value) => !value)}>
          {showCode ? <EyeIcon /> : <CodeIcon />}
        </Button>
      </header>
      {showCode ? (
        <DocsCodeBlock html={html} code={code} label={`${id.split("/")[1]}.tsx`} className="m-3 mt-0" />
      ) : (
        <div className={cn("m-3 mt-0 flex min-h-[280px] items-center justify-center rounded-lg p-6", surface === "stage" ? "bg-stage" : "bg-card shadow-ring")}>
          <Demo id={id} />
        </div>
      )}
    </section>
  )
}
