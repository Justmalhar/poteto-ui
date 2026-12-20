"use client"

import * as React from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/ai/code-block"
import { requestCode, type RequestShape } from "@/components/templates/model-playground-data"

const LANGS = [
  { value: "curl", label: "curl", language: "bash", filename: "request.sh" },
  { value: "typescript", label: "TypeScript", language: "ts", filename: "request.ts" },
  { value: "python", label: "Python", language: "python", filename: "request.py" },
] as const

type ModelPlaygroundCodeProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  request: RequestShape
  container: React.RefObject<HTMLElement | null>
}

function ModelPlaygroundCode({ open, onOpenChange, request, container }: ModelPlaygroundCodeProps) {
  const code = requestCode(request)
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent container={container} side="right" className="gap-0 p-0 data-[side=right]:@lg/playground:max-w-xl">
        <SheetHeader className="p-5 pr-14 pb-3">
          <SheetTitle>View code</SheetTitle>
          <SheetDescription>This exact request, with the current prompt and parameters. Keep your key in an environment variable.</SheetDescription>
        </SheetHeader>
        <Tabs defaultValue="curl" className="min-h-0 flex-1 gap-3 px-5 pb-5">
          <TabsList>
            {LANGS.map((l) => (
              <TabsTrigger key={l.value} value={l.value}>
                {l.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {LANGS.map((l) => (
            <TabsContent key={l.value} value={l.value} className="min-h-0">
              <CodeBlock code={code[l.value]} language={l.language} filename={l.filename} wrap />
            </TabsContent>
          ))}
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}

export { ModelPlaygroundCode }
