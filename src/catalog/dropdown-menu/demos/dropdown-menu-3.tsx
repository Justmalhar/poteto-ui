"use client"

import * as React from "react"
import { SlidersHorizontalIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function DropdownMenuChecks() {
  const [reasoning, setReasoning] = React.useState(true)
  const [tokens, setTokens] = React.useState(false)
  const [length, setLength] = React.useState("balanced")

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <SlidersHorizontalIcon />
        Display
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show in thread</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={reasoning} onCheckedChange={setReasoning}>
            Reasoning steps
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={tokens} onCheckedChange={setTokens}>
            Token count
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Response length</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={length} onValueChange={setLength}>
            <DropdownMenuRadioItem value="short">Short</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="balanced">Balanced</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="detailed">Detailed</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
