"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ComposerMenu, ComposerMenuButton } from "@/components/ai/composer-menu"
import { Message } from "@/components/ai/message"
import { TRIGGERS } from "@/catalog/composer-menu/items"

export default function ComposerMenuPanel() {
  const [draft, setDraft] = React.useState("Ask @Researcher to check @refund-policy.pdf ")
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-4 rounded-xl bg-card p-3">
      <Message role="assistant" animate={false}>
        The policy says 30 days. Two rivals moved to 45 this year.
      </Message>
      <ComposerMenu value={draft} triggers={TRIGGERS} onSelect={(item) => item.value === "clear" && setDraft("")}>
        <Composer
          value={draft}
          onValueChange={setDraft}
          placeholder="Ask, or type @"
          tools={<ComposerMenuButton trigger="@" aria-label="Mention a file, person or agent" className="size-9" />}
        />
      </ComposerMenu>
    </div>
  )
}
