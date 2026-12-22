import * as React from "react"
import type { DropzoneFile } from "@/components/ui/file-dropzone"

/** Stands in for your upload and indexing service, so the demos have something to follow. */
function advance(file: DropzoneFile): DropzoneFile {
  const progress = (file.progress ?? 0) + 0.12
  switch (file.status) {
    case "uploading":
      return progress < 1 ? { ...file, progress } : { ...file, status: "uploaded", progress: undefined }
    case "uploaded":
      return { ...file, status: "indexing", progress: 0 }
    case "indexing":
      return progress < 1 ? { ...file, progress } : { ...file, status: "ready", progress: undefined }
    default:
      return file
  }
}

export function useUploads(initial: DropzoneFile[], running = true) {
  const [files, setFiles] = React.useState(initial)
  const next = React.useRef(1)
  const busy = running && files.some((file) => ["uploading", "uploaded", "indexing"].includes(file.status))
  React.useEffect(() => {
    if (!busy) return
    const timer = setInterval(() => setFiles((all) => all.map(advance)), 320)
    return () => clearInterval(timer)
  }, [busy])

  const patch = (ids: string[], change: Partial<DropzoneFile>) => setFiles((all) => all.map((file) => (ids.includes(file.id) ? { ...file, ...change } : file)))
  return {
    files,
    onFilesAdd: (added: File[]) =>
      setFiles((all) => [...added.map((file) => ({ id: `new-${next.current++}`, name: file.name, size: file.size, status: "uploading" as const, progress: 0 })), ...all]),
    onRetry: (ids: string[]) => patch(ids, { status: "uploading", progress: 0, error: undefined }),
    onCancel: (ids: string[]) => patch(ids, { status: "cancelled", progress: undefined }),
    onRemove: (id: string) => setFiles((all) => all.filter((file) => file.id !== id)),
  }
}
