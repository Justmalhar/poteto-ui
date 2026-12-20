"use client"

import { useState } from "react"
import { CodeIcon, EyeIcon } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DocsCodeBlock } from "./code-block"
import { Demo } from "./demo"

export type FrameDemo = { id: string; title: string; html: string; code: string }

export function PreviewFrame({ demos }: { demos: FrameDemo[] }) {
  const [active, setActive] = useState(demos[0]?.id)
  const demo = demos.find((entry) => entry.id === active) ?? demos[0]
  return (
    <Tabs defaultValue="preview" className="flex flex-col gap-3">
      <TabsList>
        <TabsTrigger value="preview"><EyeIcon /> Preview</TabsTrigger>
        <TabsTrigger value="code"><CodeIcon /> Code</TabsTrigger>
      </TabsList>
      <div className="flex min-h-[380px] flex-col overflow-hidden rounded-xl bg-stage shadow-ring">
        {demos.length > 1 && (
          <div className="flex justify-center pt-5">
            <div role="radiogroup" aria-label="Variant" className="flex rounded-full bg-wash p-0.5">
              {demos.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  role="radio"
                  aria-checked={entry.id === demo.id}
                  onClick={() => setActive(entry.id)}
                  className="focus-ring h-8 rounded-full px-3 text-ui text-muted-foreground transition-colors duration-[160ms] aria-checked:bg-card aria-checked:font-medium aria-checked:text-foreground aria-checked:shadow-ring"
                >
                  {entry.title}
                </button>
              ))}
            </div>
          </div>
        )}
        <TabsContent value="preview" className="flex flex-1 items-center justify-center p-6 md:p-10">
          <Demo key={demo.id} id={demo.id} />
        </TabsContent>
        <TabsContent value="code" className="flex-1 p-3">
          <DocsCodeBlock html={demo.html} code={demo.code} label={`${demo.id.split("/")[1]}.tsx`} />
        </TabsContent>
      </div>
    </Tabs>
  )
}
