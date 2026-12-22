"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { FileDropzone } from "@/components/ui/file-dropzone"
import { useUploads } from "../upload"

const sample = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type })

export default function FileDropzoneLive() {
  const uploads = useUploads([])
  const target = React.useRef<HTMLDivElement>(null)

  // Fires the same drop event as a real one, so every check in the component runs.
  const drop = () => {
    const data = new DataTransfer()
    data.items.add(sample("Onboarding guide.pdf", 240_000, "application/pdf"))
    data.items.add(sample("Team handbook.pdf", 980_000, "application/pdf"))
    data.items.add(sample("Launch video.mov", 90_000, "video/quicktime"))
    data.items.add(sample("Full archive.pdf", 2_400_000, "application/pdf"))
    target.current?.querySelector("[data-slot=file-dropzone-target]")?.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data }))
  }

  return (
    <div ref={target} className="flex w-full max-w-[340px] flex-col gap-3 rounded-lg bg-card p-4 shadow-ring">
      <FileDropzone aria-label="Agent files" accept=".pdf" maxSize={2 * 1024 ** 2} maxFiles={5} {...uploads} />
      <Button variant="ghost" size="sm" className="self-center" onClick={drop}>
        Drop four sample files
      </Button>
    </div>
  )
}
