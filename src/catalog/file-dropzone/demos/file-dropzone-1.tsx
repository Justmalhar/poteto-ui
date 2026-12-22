"use client"

import { FileDropzone, type DropzoneFile } from "@/components/ui/file-dropzone"
import { useUploads } from "../upload"

const MB = 1024 ** 2
const FILES: DropzoneFile[] = [
  { id: "1", name: "Refund policy 2026.pdf", size: 1.8 * MB, status: "indexing", progress: 0.62 },
  { id: "2", name: "Shipping zones.csv", size: 86 * 1024, status: "uploaded" },
  { id: "3", name: "Warranty terms, EU.docx", size: 412 * 1024, status: "uploading", progress: 0.35 },
  { id: "4", name: "Product manual.pdf", size: 12.4 * MB, status: "ready" },
]

export default function FileDropzoneKnowledge() {
  const uploads = useUploads(FILES, false)
  return (
    <div className="w-full max-w-[440px] rounded-lg bg-card p-4 shadow-ring">
      <FileDropzone aria-label="Knowledge files" accept=".pdf,.docx,.csv,.md" maxSize={50 * MB} {...uploads} />
    </div>
  )
}
