"use client"

import * as React from "react"
import { UserRoundCogIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"

export default function PopoverForm() {
  const [open, setOpen] = React.useState(false)
  const [text, setText] = React.useState("I'm a product designer. Keep answers short and show examples first.")

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="ghost" />}>
        <UserRoundCogIcon />
        Custom instructions
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <PopoverHeader>
          <PopoverTitle>How should replies sound?</PopoverTitle>
          <PopoverDescription>Applied to every new chat.</PopoverDescription>
        </PopoverHeader>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} aria-label="Custom instructions" rows={3} />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" onClick={() => setOpen(false)}>
            Save
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
