"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

const TOOLS = ["Web search", "Code execution", "File reader"]

export default function CheckboxIndeterminate() {
  const [on, setOn] = useState<string[]>(["Web search"])
  const all = on.length === TOOLS.length
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-5">
      <Label>
        <Checkbox
          checked={all}
          indeterminate={on.length > 0 && !all}
          onCheckedChange={() => setOn(all ? [] : TOOLS)}
        />
        Allow all tools
      </Label>
      <div className="flex flex-col gap-3 pl-[26px]">
        {TOOLS.map((tool) => (
          <Label key={tool} className="text-muted-foreground">
            <Checkbox
              checked={on.includes(tool)}
              onCheckedChange={(checked) => setOn(checked ? [...on, tool] : on.filter((item) => item !== tool))}
            />
            {tool}
          </Label>
        ))}
      </div>
    </div>
  )
}
