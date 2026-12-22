"use client"

import * as React from "react"
import { BoldIcon, CodeIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, QuoteIcon, SparklesIcon, StrikethroughIcon } from "lucide-react"
import { Toolbar, ToolbarButton, ToolbarGroup } from "@/components/ui/toolbar"
import { cn } from "@/lib/utils"

export default function ToolbarFormatting() {
  const [on, setOn] = React.useState<Record<string, boolean>>({ bold: true })
  const [tone, setTone] = React.useState("The rollout starts on Monday with the Lisbon team, and the other offices follow a week later.")
  const toggle = (key: string) => ({ pressed: !!on[key], onClick: () => setOn((all) => ({ ...all, [key]: !all[key] })) })
  const list = (key: "bullets" | "numbers") => ({
    pressed: !!on[key],
    onClick: () => setOn((all) => ({ ...all, bullets: false, numbers: false, [key]: !all[key] })),
  })
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-3 rounded-lg bg-card p-3 shadow-ring">
      <Toolbar aria-label="Formatting" className="w-full bg-wash-faint shadow-none">
        <ToolbarGroup aria-label="Model">
          <ToolbarButton label="Shorten" icon={<SparklesIcon aria-hidden />} showLabel priority={3} onClick={() => setTone("The rollout starts Monday in Lisbon. Other offices follow a week later.")} />
        </ToolbarGroup>
        <ToolbarGroup aria-label="Text">
          <ToolbarButton label="Bold" icon={<BoldIcon aria-hidden />} priority={2} shortcut="⌘ B" {...toggle("bold")} />
          <ToolbarButton label="Italic" icon={<ItalicIcon aria-hidden />} priority={2} shortcut="⌘ I" {...toggle("italic")} />
          <ToolbarButton label="Strikethrough" icon={<StrikethroughIcon aria-hidden />} {...toggle("strike")} />
          <ToolbarButton label="Code" icon={<CodeIcon aria-hidden />} priority={1} shortcut="⌘ E" {...toggle("code")} />
        </ToolbarGroup>
        <ToolbarGroup aria-label="Blocks">
          <ToolbarButton label="Bulleted list" icon={<ListIcon aria-hidden />} priority={1} {...list("bullets")} />
          <ToolbarButton label="Numbered list" icon={<ListOrderedIcon aria-hidden />} {...list("numbers")} />
          <ToolbarButton label="Quote" icon={<QuoteIcon aria-hidden />} {...toggle("quote")} />
          <ToolbarButton label="Link" icon={<LinkIcon aria-hidden />} disabled disabledReason="Select some text first" />
        </ToolbarGroup>
      </Toolbar>
      <p
        className={cn(
          "min-h-20 px-3 pb-2 text-prose",
          on.bold && "font-medium",
          on.italic && "italic",
          on.strike && "line-through",
          on.code && "font-mono text-ui/6",
          on.quote && "rounded-sm bg-wash-faint py-2",
          (on.bullets || on.numbers) && "ms-5 list-item",
          on.numbers ? "list-decimal" : "list-disc"
        )}
      >
        {tone}
      </p>
    </div>
  )
}
