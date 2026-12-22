"use client"

import { FileDropzone, type DropzoneFile } from "@/components/ui/file-dropzone"
import { useUploads } from "../upload"

const MB = 1024 ** 2
const FILES: DropzoneFile[] = [
  { id: "1", name: "Board deck, scanned.pdf", size: 31.2 * MB, status: "failed", failedAt: "index", error: "Uploaded, but page 14 has no readable text" },
  { id: "2", name: "Call notes, March.docx", size: 220 * 1024, status: "failed", failedAt: "upload", error: "The connection dropped at 40%" },
  { id: "3", name: "Old price list.csv", size: 64 * 1024, status: "cancelled" },
  { id: "4", name: "Price list.csv", size: 71 * 1024, status: "ready" },
]

export default function FileDropzoneTrouble() {
  const uploads = useUploads(FILES)
  return (
    <div className="w-full max-w-[440px] rounded-lg bg-card p-4 shadow-ring">
      <FileDropzone aria-label="Meeting files" accept=".pdf,.docx,.csv" maxSize={50 * MB} {...uploads} />
    </div>
  )
}
