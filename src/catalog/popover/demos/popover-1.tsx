"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, Share2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

export default function PopoverDefault() {
  const [copied, setCopied] = React.useState(false)

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <Share2Icon />
        Share chat
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Share a read-only link</PopoverTitle>
          <PopoverDescription>Anyone with the link sees the chat up to this message. Later messages stay private.</PopoverDescription>
        </PopoverHeader>
        <div className="flex items-center gap-2 rounded-full bg-wash py-1 pr-1 pl-3">
          <span className="min-w-0 flex-1 truncate text-ui text-muted-foreground">poteto.chat/s/8f2k1x</span>
          <Button size="sm" onClick={() => setCopied(true)}>
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
