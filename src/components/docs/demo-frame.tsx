"use client"

import { useState } from "react"
import { CodeIcon, ExternalLinkIcon, EyeIcon, RotateCcwIcon, SmartphoneIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { DocsCodeBlock } from "./code-block"
import { Demo } from "./demo"

export type DemoFrameProps = {
  id: string
  html: string
  code: string
  surface?: "stage" | "card"
  tall?: boolean
}

export function DemoFrame({ id, html, code, surface = "stage", tall }: DemoFrameProps) {
  const [narrow, setNarrow] = useState(false)
  const [run, setRun] = useState(0)
  const [tab, setTab] = useState("preview")
  return (
    <Tabs value={tab} onValueChange={(value) => setTab(String(value))} className="@container/frame w-full gap-0 overflow-hidden rounded-lg bg-card shadow-ring">
      <div className="flex h-14 items-center justify-between gap-1 px-2.5">
        <TabsList aria-label="Example view" variant="line">
          <TabsTrigger value="preview"><EyeIcon /> Preview</TabsTrigger>
          <TabsTrigger value="code"><CodeIcon /> Code</TabsTrigger>
        </TabsList>
        <div className="flex items-center gap-1">
          {tab === "preview" && (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                className="hidden aria-pressed:bg-wash @lg/frame:inline-flex"
                aria-label="Phone width"
                aria-pressed={narrow}
                title="Phone width"
                onClick={() => setNarrow(!narrow)}
              >
                <SmartphoneIcon />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Restart example" title="Restart example" onClick={() => setRun(run + 1)}>
                <RotateCcwIcon />
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Open preview in a new tab"
            nativeButton={false}
            render={<a href={`/preview/${id}`} target="_blank" rel="noreferrer" />}
          >
            <ExternalLinkIcon />
          </Button>
        </div>
      </div>
      <TabsContent
        value="preview"
        className={cn(
          "@container flex items-center justify-center overflow-x-auto p-3 @md:p-10",
          tall ? "min-h-[560px]" : "min-h-[340px]",
          // A stage well is set apart by tone; a card well sits flush under a single hairline so the frame keeps one edge.
          surface === "stage" ? "m-2 mt-0 rounded-lg bg-stage" : "bg-card shadow-[0_-1px_0_var(--border)]"
        )}
      >
        <div key={run} className={cn("flex w-full min-w-0 justify-center transition-[max-width] duration-[260ms] ease-out-soft motion-reduce:transition-none", narrow ? "max-w-[390px]" : "max-w-full")}>
          <Demo id={id} />
        </div>
      </TabsContent>
      <TabsContent value="code" className="m-2 mt-0">
        <DocsCodeBlock html={html} code={code} label={`${id.split("/")[1]}.tsx`} />
      </TabsContent>
    </Tabs>
  )
}
