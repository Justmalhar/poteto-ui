"use client"

import { useState } from "react"
import { ArrowUpRightIcon, CheckIcon, CodeIcon, CopyIcon, EyeIcon, RotateCcwIcon, SmartphoneIcon, WrapTextIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useCopy } from "@/components/ai/message-actions"
import { Demo } from "./demo"

export type DemoFrameProps = {
  id: string
  html: string
  code: string
  surface?: "stage" | "card"
  tall?: boolean
}

function FrameAction({ label, className, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="ghost" size="icon-sm" {...props} />}
        aria-label={label}
        className={cn(
          "text-ink-64 hover:bg-card hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-ring dark:hover:bg-rule dark:aria-pressed:bg-rule",
          className
        )}
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function DemoFrame({ id, html, code, surface = "stage", tall }: DemoFrameProps) {
  const [narrow, setNarrow] = useState(false)
  const [run, setRun] = useState(0)
  const [tab, setTab] = useState("preview")
  const [wrap, setWrap] = useState(true)
  const { copy, copied, failed } = useCopy()
  const feedback = copied ? "Copied" : failed ? "Copy failed" : ""

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(String(value))} className="@container/frame w-full gap-0 overflow-hidden rounded-xl bg-card shadow-ring">
      <div className="flex h-14 items-center justify-between gap-2 px-2.5">
        <TabsList aria-label="Example view" className="shrink-0">
          <TabsTrigger value="preview"><EyeIcon className="hidden @sm/frame:block" /> Preview</TabsTrigger>
          <TabsTrigger value="code"><CodeIcon className="hidden @sm/frame:block" /> Code</TabsTrigger>
        </TabsList>
        {tab === "code" && (
          <span className="hidden truncate font-mono text-caption text-muted-foreground @lg/frame:block">
            {id.split("/")[1]}.tsx
          </span>
        )}
        <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-wash p-1">
          {tab === "preview" ? (
            <>
              <FrameAction label="Phone width" className="hidden @lg/frame:inline-flex" aria-pressed={narrow} onClick={() => setNarrow(!narrow)}>
                <SmartphoneIcon className="size-4" />
              </FrameAction>
              <FrameAction label="Restart example" onClick={() => setRun(run + 1)}>
                <RotateCcwIcon className="size-4" />
              </FrameAction>
            </>
          ) : (
            <>
              <FrameAction label="Wrap lines" aria-pressed={wrap} onClick={() => setWrap(!wrap)}>
                <WrapTextIcon className="size-4" />
              </FrameAction>
              <FrameAction label={feedback || "Copy code"} onClick={() => copy(code)}>
                {copied ? <CheckIcon className="size-4" /> : failed ? <XIcon className="size-4" /> : <CopyIcon className="size-4" />}
              </FrameAction>
              <span className="sr-only" role="status">{feedback}</span>
            </>
          )}
          <span aria-hidden className="mx-1 h-4 w-px bg-rule" />
          <FrameAction
            label="Open preview in a new tab"
            nativeButton={false}
            render={<a href={`/preview/${id}`} target="_blank" rel="noreferrer" />}
          >
            <ArrowUpRightIcon className="size-4" />
          </FrameAction>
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
      <TabsContent value="code" className="m-2 mt-0 overflow-hidden rounded-lg bg-muted has-[pre:focus-visible]:shadow-focus">
        <div
          className={cn(
            "docs-code overflow-auto p-4 font-mono text-ui leading-5 [&_pre]:outline-none",
            tall ? "h-[560px]" : "h-[340px]",
            wrap && "[&_pre]:whitespace-pre-wrap [&_pre]:[overflow-wrap:anywhere]"
          )}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </TabsContent>
    </Tabs>
  )
}
