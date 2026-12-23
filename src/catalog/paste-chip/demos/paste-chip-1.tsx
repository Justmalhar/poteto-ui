"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ProviderIcon } from "@/components/ai/icons"
import { ModelPicker } from "@/components/ai/model-picker"
import { PasteChips, usePasteChips, type PastedItem, type PastedLink } from "@/components/ai/paste-chip"
import { START, readTitle } from "@/catalog/paste-chip/samples"

const MODELS = [{ id: "opus", name: "Claude Opus 5.6", icon: <ProviderIcon provider="claude" /> }]

export default function PasteChipComposer() {
  const [items, setItems] = React.useState<PastedItem[]>(START)
  const update = (next: PastedItem) => setItems((all) => all.map((item) => (item.id === next.id ? next : item)))
  const onLink = (link: PastedLink) => {
    update({ ...link, status: "loading" })
    readTitle(link, update)
  }
  const paste = usePasteChips({ items, onItemsChange: setItems, onLink })
  return (
    <Composer
      {...paste}
      className="max-w-[560px]"
      defaultValue="Why do these webhooks time out? Check the log against the retry rules."
      placeholder="Paste a log, a link or a table"
      attachments={<PasteChips items={items} onItemsChange={setItems} onLink={onLink} />}
      model={<ModelPicker models={MODELS} />}
      canSubmit={items.length > 0 || undefined}
      onSubmit={() => setItems([])}
    />
  )
}
