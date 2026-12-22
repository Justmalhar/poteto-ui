"use client"

import * as React from "react"
import { Attachments, type ComposerAttachment } from "@/components/ai/attachments"
import { Composer } from "@/components/ai/composer"
import { PasteChips, usePasteChips, type PastedItem, type PastedLink } from "@/components/ai/paste-chip"
import { CopyButton } from "@/components/ui/copy-button"
import { LOG, TABLE, readTitle } from "@/catalog/paste-chip/samples"

export default function PasteChipTry() {
  const [items, setItems] = React.useState<PastedItem[]>([{ id: "table", kind: "text", text: TABLE }])
  const [files, setFiles] = React.useState<ComposerAttachment[]>([])
  const nextId = React.useRef(0)
  const update = (next: PastedItem) => setItems((all) => all.map((item) => (item.id === next.id ? next : item)))
  const onLink = (link: PastedLink) => {
    update({ ...link, status: "loading" })
    readTitle(link, update)
  }
  const onFiles = (added: File[]) =>
    setFiles((all) => [...all, ...added.map((file) => ({ id: String(nextId.current++), name: file.name, size: file.size, src: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined }))])
  const paste = usePasteChips({ items, onItemsChange: setItems, onLink, onFiles })
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-4 rounded-xl bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="basis-full text-ui text-muted-foreground">Copy one of these or a screenshot, paste it below, then press undo.</p>
        <CopyButton value={LOG} variant="secondary">
          148 log lines
        </CopyButton>
        <CopyButton value="https://docs.tidewater.dev/webhooks/retries" variant="secondary">
          A link
        </CopyButton>
        <CopyButton value="Order 48217 was refunded twice." variant="secondary">
          One sentence
        </CopyButton>
      </div>
      <Composer
        {...paste}
        placeholder="Paste here"
        onFiles={onFiles}
        attachments={
          <>
            {files.length > 0 && <Attachments items={files} onRemove={(id) => setFiles((all) => all.filter((file) => file.id !== id))} />}
            <PasteChips items={items} onItemsChange={setItems} onLink={onLink} />
          </>
        }
        onSubmit={() => {
          setItems([])
          setFiles([])
        }}
      />
    </div>
  )
}
