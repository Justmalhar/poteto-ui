"use client"

import { useState } from "react"
import { ArrowUpIcon, PaperclipIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from "@/components/ui/input-group"

export default function InputGroupPromptField() {
  const [prompt, setPrompt] = useState("")
  return (
    <div className="w-full max-w-md rounded-lg bg-card p-5">
      <InputGroup className="rounded-lg">
        <InputGroupTextarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Ask about this repository"
          aria-label="Prompt"
          className="min-h-12"
        />
        <InputGroupAddon align="block-end" className="justify-between">
          <div className="flex items-center gap-1">
            <InputGroupButton size="icon-sm" aria-label="Attach file">
              <PaperclipIcon />
            </InputGroupButton>
            <InputGroupText className="text-caption">Opus 5.5</InputGroupText>
          </div>
          <InputGroupButton size="icon-sm" variant="default" aria-label="Send" disabled={!prompt.trim()}>
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
