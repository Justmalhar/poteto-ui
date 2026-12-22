"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { PasteChips, usePasteChips } from "@/components/ai/paste-chip"
import { START } from "@/catalog/paste-chip/samples"

export default function PasteChipNarrow() {
  const [items, setItems] = React.useState(START)
  const paste = usePasteChips({ items, onItemsChange: setItems })
  return (
    <Composer
      {...paste}
      className="max-w-[300px]"
      defaultValue="Which orders failed?"
      attachments={<PasteChips items={items} onItemsChange={setItems} />}
      onSubmit={() => setItems([])}
    />
  )
}
