"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { PasteChips, usePasteChips, type PastedItem, type PastedLink } from "@/components/ai/paste-chip"
import { ARTICLE, readTitle } from "@/catalog/paste-chip/samples"

const START: PastedItem[] = [
  { id: "long", kind: "text", text: ARTICLE },
  { id: "loading", kind: "link", url: "https://status.tidewater.dev/incidents/2214", status: "loading" },
  { id: "failed", kind: "link", url: "https://wiki.tidewater.internal/refunds", status: "failed" },
]

export default function PasteChipProblems() {
  const [items, setItems] = React.useState(START)
  const update = (next: PastedItem) => setItems((all) => all.map((item) => (item.id === next.id ? next : item)))
  const onLink = (link: PastedLink) => {
    update({ ...link, status: "loading" })
    readTitle(link, update)
  }
  const paste = usePasteChips({ items, onItemsChange: setItems, onLink, maxLength: 2000 })
  return (
    <Composer
      {...paste}
      className="max-w-[560px]"
      defaultValue="Turn these notes into three findings."
      attachments={<PasteChips items={items} onItemsChange={setItems} onLink={onLink} maxLength={2000} />}
      onSubmit={() => setItems([])}
    />
  )
}
