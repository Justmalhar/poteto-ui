"use client"

import * as React from "react"
import { ChevronDownIcon, SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const models = [
  { id: "opus", name: "Opus 5.5", note: "Deepest reasoning" },
  { id: "sonnet", name: "Sonnet 5.5", note: "Everyday work" },
  { id: "haiku", name: "Haiku 5.5", note: "Fastest replies" },
]

export default function DropdownMenuModelPicker() {
  const [model, setModel] = React.useState("sonnet")
  const current = models.find((m) => m.id === model)

  return (
    <div className="flex w-full max-w-sm items-center gap-1 rounded-xl bg-card p-2 shadow-ring">
      <span className="flex-1 truncate px-2 text-prose text-muted-foreground">Ask anything</span>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
          <SparklesIcon />
          {current?.name}
          <ChevronDownIcon className="text-ink-3" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Model</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
              {models.map((m) => (
                <DropdownMenuRadioItem key={m.id} value={m.id}>
                  <span className="truncate">{m.name}</span>
                  <span className="ml-auto truncate text-caption text-muted-foreground">{m.note}</span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
