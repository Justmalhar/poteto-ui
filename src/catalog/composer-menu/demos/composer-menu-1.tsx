"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { ComposerMenu, ComposerMenuButton } from "@/components/ai/composer-menu"
import { ProviderIcon } from "@/components/ai/icons"
import { Message } from "@/components/ai/message"
import { ModelPicker } from "@/components/ai/model-picker"
import { TRIGGERS } from "@/catalog/composer-menu/items"

const MODELS = [
  { id: "opus", name: "Claude Opus 5.5", icon: <ProviderIcon provider="claude" /> },
  { id: "gemini", name: "Gemini Pro", icon: <ProviderIcon provider="gemini" /> },
]

export default function ComposerMenuChat() {
  const [draft, setDraft] = React.useState("/compare @refund-policy.pdf with @returns-2026.csv, then draft a note to @Priya Nair ")
  const [sent, setSent] = React.useState("Which of our returns broke the 30 day rule?")
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-5 rounded-xl bg-card p-4">
      <Message role="user" animate={false}>
        {sent}
      </Message>
      <Message role="assistant" animate={false}>
        212 returns arrived after day 30, and 61 of them were still refunded. Most came from one store. Point me at the files and I can list them.
      </Message>
      <ComposerMenu value={draft} triggers={TRIGGERS} onSelect={(item) => item.value === "clear" && setDraft("")}>
        <Composer
          value={draft}
          onValueChange={setDraft}
          onSubmit={setSent}
          placeholder="Type / for commands or @ for files and people"
          model={<ModelPicker models={MODELS} />}
          tools={
            <>
              <ComposerMenuButton trigger="@" aria-label="Mention a file, person or agent" />
              <ComposerMenuButton trigger="/" aria-label="Browse commands" disabled={draft.trim() !== ""} />
            </>
          }
        />
      </ComposerMenu>
    </div>
  )
}
