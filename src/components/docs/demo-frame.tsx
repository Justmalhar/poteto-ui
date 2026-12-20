"use client"

import { CodeIcon, ExternalLinkIcon, EyeIcon } from "lucide-react"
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
  return (
    <Tabs defaultValue="preview" className="gap-0 overflow-hidden rounded-xl bg-card shadow-ring">
      <div className="flex h-12 items-center justify-between px-3">
        <TabsList>
          <TabsTrigger value="preview"><EyeIcon /> Preview</TabsTrigger>
          <TabsTrigger value="code"><CodeIcon /> Code</TabsTrigger>
        </TabsList>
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
      <TabsContent
        value="preview"
        className={cn(
          "@container flex items-center justify-center overflow-x-auto p-3 @md:p-10",
          tall ? "min-h-[560px]" : "min-h-[340px]",
          // A stage well is set apart by tone; a card well sits flush under a single hairline so the frame keeps one edge.
          surface === "stage" ? "m-2 mt-0 rounded-lg bg-stage" : "bg-card shadow-[0_-1px_0_var(--border)]"
        )}
      >
        <div className="flex w-full min-w-0 justify-center">
          <Demo id={id} />
        </div>
      </TabsContent>
      <TabsContent value="code" className="m-2 mt-0">
        <DocsCodeBlock html={html} code={code} label={`${id.split("/")[1]}.tsx`} />
      </TabsContent>
    </Tabs>
  )
}
