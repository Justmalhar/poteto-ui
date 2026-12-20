"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon, LinkIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

export default function InputGroupStates() {
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-card p-5">
      <InputGroup>
        <InputGroupInput readOnly value="poteto.chat/s/8f2k1x" aria-label="Share link" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={copied ? "Copied" : "Copy link"}
            onClick={() => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1400)
            }}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput disabled value="Sharing is off for this workspace" aria-label="Disabled share link" />
        <InputGroupAddon>
          <LinkIcon />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-invalid defaultValue="localhost:3000/webhook" aria-label="Webhook URL" />
        <InputGroupAddon>
          <LinkIcon />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
