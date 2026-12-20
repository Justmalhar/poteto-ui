"use client"

import { ScrollArea } from "@/components/ui/scroll-area"

const suggestions = [
  "Summarise this PDF", "Write a SQL query", "Plan a 3 day trip", "Explain like I am five",
  "Draft a cold email", "Review my code", "Make it shorter", "Brainstorm names",
]

export default function ScrollAreaHorizontal() {
  return (
    <ScrollArea className="w-full max-w-sm">
      <div className="flex w-max gap-2 pb-3">
        {suggestions.map((s) => (
          <button key={s} type="button" className="press h-8 shrink-0 rounded-full bg-wash px-3.5 text-ui font-medium hover:bg-wash-firm">
            {s}
          </button>
        ))}
      </div>
    </ScrollArea>
  )
}
