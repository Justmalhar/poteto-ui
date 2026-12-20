"use client"

import { Attachments } from "@/components/ai/attachments"

export default function AttachmentsError() {
  return (
    <div className="w-full max-w-[560px] rounded-xl bg-card p-4">
      <Attachments
        items={[
          { id: "1", name: "contract-redlines.docx", size: 318_000 },
          { id: "2", name: "scanned-invoice-march.pdf", size: 31_400_000, error: true },
        ]}
        onRemove={() => {}}
      />
    </div>
  )
}
