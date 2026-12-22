"use client"

import * as React from "react"
import { FileTextIcon } from "lucide-react"
import { Composer } from "@/components/ai/composer"
import { ComposerMenu } from "@/components/ai/composer-menu"
import { TRIGGERS } from "@/catalog/composer-menu/items"

const GONE = { "@": [{ value: "launch-plan.md", missing: "was deleted on Monday", icon: <FileTextIcon /> }] }

export default function ComposerMenuMissing() {
  const [draft, setDraft] = React.useState("Rewrite the intro of @launch-plan.md in the voice of @tone-guide.md ")
  return (
    <ComposerMenu value={draft} triggers={TRIGGERS} references={GONE} className="max-w-[560px]">
      <Composer value={draft} onValueChange={setDraft} />
    </ComposerMenu>
  )
}
