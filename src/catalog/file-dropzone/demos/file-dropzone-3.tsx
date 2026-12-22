"use client"

import { FileDropzone, type DropzoneFile, type DropzoneStatus } from "@/components/ui/file-dropzone"
import { useUploads } from "../upload"

const TOPICS = ["Billing", "Returns", "Accounts", "Delivery", "Security", "Integrations", "Warranty", "Getting started"]

const statusAt = (i: number): DropzoneStatus => (i === 41 || i === 97 || i === 163 ? "failed" : i < 148 ? "ready" : i < 156 ? "indexing" : i < 174 ? "uploaded" : "uploading")

const FILES: DropzoneFile[] = Array.from({ length: 200 }, (_, i) => {
  const status = statusAt(i)
  return {
    id: `a${i}`,
    name: `${TOPICS[i % TOPICS.length]} article ${String(i + 1).padStart(3, "0")}.md`,
    size: 4096 + ((i * 7919) % 48000),
    status,
    progress: status === "indexing" || status === "uploading" ? ((i * 37) % 90) / 100 : undefined,
    ...(status === "failed" && { failedAt: "index" as const, error: "The file is empty" }),
  }
})

export default function FileDropzoneMany() {
  const uploads = useUploads(FILES, false)
  return (
    <div className="w-full max-w-[520px] rounded-lg bg-card p-4 shadow-ring">
      <FileDropzone aria-label="Help center articles" accept=".md,.html" maxVisible={5} {...uploads} />
    </div>
  )
}
