"use client"

import * as React from "react"
import { DropdownMenuRadioGroup, DropdownMenuRadioItem } from "@/components/ui/dropdown-menu"
import { LabelSwap } from "@/components/ui/label-swap"
import { SplitButton } from "@/components/ui/split-button"

const WAYS = {
  merge: "Merge",
  squash: "Squash and merge",
  queue: "Add to queue",
}
type Way = keyof typeof WAYS

export default function SplitButtonChoice() {
  const [way, setWay] = React.useState<Way>("squash")
  return (
    <SplitButton
      menuLabel="Choose how to merge"
      menu={
        <DropdownMenuRadioGroup value={way} onValueChange={(next: Way) => setWay(next)}>
          {(Object.keys(WAYS) as Way[]).map((key) => (
            <DropdownMenuRadioItem key={key} value={key} closeOnClick>
              {WAYS[key]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      }
    >
      <LabelSwap labels={WAYS} value={way} fit="active" />
    </SplitButton>
  )
}
