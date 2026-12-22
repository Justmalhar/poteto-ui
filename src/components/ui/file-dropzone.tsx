"use client"

import * as React from "react"
import { RotateCwIcon, UploadIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon, type Status } from "@/components/ui/status-icon"

/** Uploaded and indexed are separate: a file that arrived cannot be searched until it is ready. */
type DropzoneStatus = "uploading" | "uploaded" | "indexing" | "ready" | "failed" | "cancelled"

type DropzoneFile = {
  id: string
  name: string
  /** Bytes. */
  size: number
  status: DropzoneStatus
  /** 0 to 1 for the step it is in. Leave it out when you do not know. */
  progress?: number
  /** Why it failed, in words a person can act on. */
  error?: string
  /** The step that failed. Its half of the bar stays empty. */
  failedAt?: "upload" | "index"
}

type RejectReason = "type" | "size" | "duplicate" | "count"
type RejectedFile = { file: File; reason: RejectReason }

type FileDropzoneProps = Omit<React.ComponentProps<"div">, "children" | "onDrop"> & {
  files?: DropzoneFile[]
  /** Runs with the files that passed the checks. Start the upload here. */
  onFilesAdd: (files: File[]) => void
  onReject?: (rejected: RejectedFile[]) => void
  onRetry?: (ids: string[]) => void
  /** Stops an upload or the indexing. */
  onCancel?: (ids: string[]) => void
  onRemove?: (id: string) => void
  /** Same as a file input: ".pdf,.docx,image/*". */
  accept?: string
  /** Bytes. */
  maxSize?: number
  /** Most files in the list at once. */
  maxFiles?: number
  /** Replaces the line about types and size. */
  hint?: React.ReactNode
  /** Rows shown before the rest fold into a summary. */
  maxVisible?: number
  /** One hidden field with the id is sent for each ready file. */
  name?: string
  required?: boolean
  disabled?: boolean
}

// Enough to tell during a drag, when the browser gives the type but not the name.
const MIME: Record<string, string> = {
  ".pdf": "application/pdf", ".csv": "text/csv", ".txt": "text/plain", ".html": "text/html", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".zip": "application/zip",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
}

const TYPE_NAMES: Record<string, string> = { ".md": "Markdown", "image/*": "images", "audio/*": "audio", "video/*": "video", ".jpeg": "JPG" }

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`
  if (size < 1024 ** 2) return `${Math.round(size / 1024)} KB`
  const mb = size / 1024 ** 2
  return mb < 1024 ? `${Number(mb.toFixed(1))} MB` : `${Number((mb / 1024).toFixed(1))} GB`
}

const tokensOf = (accept = "") => accept.toLowerCase().split(",").map((token) => token.trim()).filter(Boolean)
const matchesType = (type: string, token: string) => (token.endsWith("/*") ? type.startsWith(token.slice(0, -1)) : type === token)
const count = (n: number, noun = "file") => `${n.toLocaleString("en-US")} ${noun}${n === 1 ? "" : "s"}`
const joined = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`)

function describe(accept?: string, maxSize?: number) {
  const types = joined([...new Set(tokensOf(accept).map((token) => TYPE_NAMES[token] ?? token.replace(/^\./, "").toUpperCase()))])
  const size = maxSize ? `up to ${formatBytes(maxSize)}` : ""
  const line = [types || "Any file", size].filter(Boolean).join(", ")
  return line[0].toUpperCase() + line.slice(1)
}

function accepts(file: File, tokens: string[]) {
  const name = file.name.toLowerCase()
  return !tokens.length || tokens.some((token) => (token.startsWith(".") ? name.endsWith(token) : matchesType(file.type, token)))
}

/** True only when every dragged file is surely the wrong type. An unknown one gets the benefit of the doubt. */
function surelyWrong(items: DataTransferItemList, tokens: string[]) {
  const types = Array.from(items).filter((item) => item.kind === "file").map((item) => item.type)
  if (!tokens.length || !types.length) return false
  return types.every((type) => type && tokens.every((token) => (token.startsWith(".") ? MIME[token] !== undefined && MIME[token] !== type : !matchesType(type, token))))
}

async function readEntry(entry: FileSystemEntry): Promise<File[]> {
  if (entry.isFile) return new Promise((resolve) => (entry as FileSystemFileEntry).file((file) => resolve([file]), () => resolve([])))
  const reader = (entry as FileSystemDirectoryEntry).createReader()
  const found: File[] = []
  // A folder is read in batches, and an empty batch means the end.
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((resolve) => reader.readEntries(resolve, () => resolve([])))
    if (!batch.length) return found
    for (const child of batch) if (!child.name.startsWith(".")) found.push(...(await readEntry(child)))
  }
}

function readDrop(data: DataTransfer): Promise<File[]> {
  // Entries must be taken before the event ends.
  const entries = Array.from(data.items).flatMap((item) => (item.kind === "file" ? (item.webkitGetAsEntry?.() ?? []) : []))
  if (!entries.some((entry) => entry.isDirectory)) return Promise.resolve(Array.from(data.files))
  return Promise.all(entries.map(readEntry)).then((all) => all.flat())
}

const isActive = (file: DropzoneFile) => file.status === "uploading" || file.status === "uploaded" || file.status === "indexing"

const ICON: Record<DropzoneStatus, Status> = { uploading: "running", uploaded: "queued", indexing: "running", ready: "done", failed: "failed", cancelled: "cancelled" }

function wordsFor({ status, progress, error }: DropzoneFile) {
  const percent = progress === undefined ? "" : ` ${Math.round(progress * 100)}%`
  switch (status) {
    case "uploading":
      return `Uploading${percent}`
    case "uploaded":
      return "Uploaded, waiting to be indexed"
    case "indexing":
      return `Uploaded, indexing${percent}`
    case "ready":
      return "Ready to search"
    case "failed":
      return error ?? "Something went wrong"
    case "cancelled":
      return "Cancelled"
  }
}

/** Two halves of one bar: the upload, then the indexing. */
function StepBar({ upload, index }: { upload: number; index: number }) {
  return (
    <span aria-hidden className="flex h-1 gap-0.5 overflow-hidden rounded-full">
      {[upload, index].map((value, i) => (
        <span key={i} className="flex-1 bg-track">
          <span className="block h-full bg-foreground transition-[width] duration-[260ms] ease-out-soft motion-reduce:transition-none" style={{ width: `${Math.min(1, Math.max(0, value)) * 100}%` }} />
        </span>
      ))}
    </span>
  )
}

type RowProps = { file: DropzoneFile } & Pick<FileDropzoneProps, "onRetry" | "onCancel" | "onRemove">

const FileRow = React.memo(function FileRow({ file, onRetry, onCancel, onRemove }: RowProps) {
  const active = isActive(file)
  const stopped = file.status === "failed" || file.status === "cancelled"
  const close = active ? onCancel && (() => onCancel([file.id])) : onRemove && (() => onRemove(file.id))
  return (
    <li
      data-slot="file-dropzone-row"
      data-status={file.status}
      className="flex min-h-12 items-center gap-3 py-1.5 [contain-intrinsic-size:auto_48px] [content-visibility:auto]"
    >
      <StatusIcon aria-hidden status={ICON[file.status]} progress={file.progress === undefined ? undefined : file.progress * 100} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-baseline gap-2">
          <span title={file.name} className="min-w-0 truncate text-ui font-medium">{file.name}</span>
          <span className={cn("shrink-0 text-caption text-muted-foreground tabular-nums", stopped && "hidden @sm:inline")}>{formatBytes(file.size)}</span>
        </span>
        <span className={cn("text-caption tabular-nums", file.status === "failed" ? "text-destructive-ink" : "truncate text-muted-foreground")}>{wordsFor(file)}</span>
        {active && (
          <span className="mt-1.5 mb-0.5">
            <StepBar upload={file.status === "uploading" ? (file.progress ?? 0) : 1} index={file.status === "indexing" ? (file.progress ?? 0) : 0} />
          </span>
        )}
      </span>
      <span className="-me-1.5 flex shrink-0 items-center pointer-coarse:gap-2">
        {stopped && onRetry && (
          <Button variant="secondary" size="sm" aria-label={`Retry ${file.name}`} onClick={() => onRetry([file.id])} className="me-1">
            Retry
          </Button>
        )}
        {close && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`${active ? "Cancel" : "Remove"} ${file.name}`}
            onClick={close}
            className="text-ink-3 hover:text-foreground pointer-coarse:size-11"
          >
            <XIcon aria-hidden />
          </Button>
        )}
      </span>
    </li>
  )
})

const RANK: Record<DropzoneStatus, number> = { failed: 0, uploading: 1, indexing: 2, uploaded: 3, cancelled: 4, ready: 5 }

function FileDropzone({
  files = [],
  onFilesAdd,
  onReject,
  onRetry,
  onCancel,
  onRemove,
  accept,
  maxSize = Infinity,
  maxFiles = Infinity,
  hint,
  maxVisible = 6,
  name,
  required = false,
  disabled = false,
  id: idProp,
  className,
  "aria-label": label = "Add files",
  "aria-invalid": ariaInvalid,
  "aria-describedby": describedBy,
  ...props
}: FileDropzoneProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const input = React.useRef<HTMLInputElement>(null)
  const target = React.useRef<HTMLDivElement>(null)
  const browse = React.useRef<HTMLButtonElement>(null)
  const [over, setOver] = React.useState<"valid" | "invalid" | null>(null)
  const [rejected, setRejected] = React.useState<RejectedFile[]>([])
  const [added, setAdded] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const tokens = tokensOf(accept)

  const take = (incoming: File[]) => {
    if (disabled || !incoming.length) return
    const seen = new Set(files.map((file) => `${file.name}/${file.size}`))
    const good: File[] = []
    const bad: RejectedFile[] = []
    for (const file of incoming) {
      const key = `${file.name}/${file.size}`
      const reason: RejectReason | null = !accepts(file, tokens)
        ? "type"
        : file.size > maxSize
          ? "size"
          : seen.has(key)
            ? "duplicate"
            : files.length + good.length >= maxFiles
              ? "count"
              : null
      if (reason) bad.push({ file, reason })
      else {
        seen.add(key)
        good.push(file)
      }
    }
    setRejected(bad)
    setAdded(good.length ? `${count(good.length)} added` : "")
    if (good.length) onFilesAdd(good)
    if (bad.length) onReject?.(bad)
  }

  const onPaste = React.useEffectEvent((event: ClipboardEvent) => {
    const pasted = Array.from(event.clipboardData?.files ?? [])
    if (event.defaultPrevented || !pasted.length || !target.current?.matches(":hover, :focus-within")) return
    event.preventDefault()
    take(pasted)
  })
  React.useEffect(() => {
    document.addEventListener("paste", onPaste)
    return () => document.removeEventListener("paste", onPaste)
  }, [])

  const why = ({ file, reason }: RejectedFile) =>
    reason === "type"
      ? "this type is not supported"
      : reason === "size"
        ? `${formatBytes(file.size)} is over the ${formatBytes(maxSize)} limit`
        : reason === "duplicate"
          ? "already in the list"
          : `the list holds ${count(maxFiles)}`

  const by = (...statuses: DropzoneStatus[]) => files.filter((file) => statuses.includes(file.status))
  const failed = by("failed")
  const ready = by("ready")
  const active = files.filter(isActive)
  const many = files.length > maxVisible
  // Folded, the rows that need a person or are still moving come first.
  const shown = many && !open ? files.slice().sort((a, b) => RANK[a.status] - RANK[b.status]).slice(0, maxVisible) : files
  const tally = [
    [ready.length, "ready"],
    [by("uploading").length, "uploading"],
    [by("uploaded").length, "waiting"],
    [by("indexing").length, "indexing"],
    [failed.length, "failed"],
    [by("cancelled").length, "cancelled"],
  ] as const
  const uploaded = files.reduce((sum, file) => sum + (file.status === "uploading" ? (file.progress ?? 0) : file.status === "cancelled" || (file.status === "failed" && file.failedAt !== "index") ? 0 : 1), 0)
  const indexed = files.reduce((sum, file) => sum + (file.status === "ready" ? 1 : file.status === "indexing" ? (file.progress ?? 0) : 0), 0)
  const news = active.length ? "" : failed.length ? `${count(failed.length)} failed` : ready.length ? `${count(ready.length)} ready to search` : ""

  return (
    <div data-slot="file-dropzone" id={id} className={cn("@container flex w-full min-w-0 flex-col gap-3", className)} {...props}>
      <div
        ref={target}
        role="group"
        aria-label={label}
        data-slot="file-dropzone-target"
        data-over={over ?? undefined}
        aria-disabled={disabled || undefined}
        onClick={(event) => {
          if (disabled || (event.target as Element).closest("button, input, a")) return
          input.current?.click()
        }}
        onDragOver={(event) => {
          if (disabled || !event.dataTransfer.types.includes("Files")) return
          event.preventDefault()
          event.dataTransfer.dropEffect = "copy"
          setOver(surelyWrong(event.dataTransfer.items, tokens) ? "invalid" : "valid")
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setOver(null)
          void readDrop(event.dataTransfer).then(take)
        }}
        className={cn(
          "group/target flex min-h-36 flex-col items-center justify-center gap-3 rounded-lg px-4 py-5 text-center outline-1 -outline-offset-1 outline-rule outline-dashed transition-[background-color,outline-color] duration-[160ms] not-aria-disabled:cursor-pointer not-aria-disabled:hover:bg-wash-faint aria-disabled:opacity-50",
          "data-[over=valid]:bg-wash data-[over=valid]:outline-2 data-[over=valid]:-outline-offset-2 data-[over=valid]:outline-foreground data-[over=valid]:outline-solid data-[over=invalid]:outline-2 data-[over=invalid]:-outline-offset-2 data-[over=invalid]:outline-destructive",
          ariaInvalid && ariaInvalid !== "false" && "outline-destructive"
        )}
      >
        <span className="flex flex-col items-center gap-1">
          <UploadIcon aria-hidden className="mb-1 size-5 text-ink-3 transition-[translate] duration-[260ms] ease-out-soft motion-safe:group-data-[over=valid]/target:translate-y-1" />
          <span className="text-label font-medium">
            {over === "valid" ? "Drop to add" : over === "invalid" ? "These files are not supported" : "Drop or paste files here"}
          </span>
          <span id={`${id}-hint`} className="text-caption text-balance text-muted-foreground">
            {hint ?? describe(accept, Number.isFinite(maxSize) ? maxSize : undefined)}
          </span>
        </span>
        <Button ref={browse} type="button" variant="secondary" size="sm" disabled={disabled} aria-describedby={[describedBy, `${id}-hint`].filter(Boolean).join(" ")} aria-invalid={ariaInvalid} onClick={() => input.current?.click()}>
          Browse files
        </Button>
        <input
          ref={input}
          type="file"
          multiple={maxFiles > 1}
          accept={accept}
          disabled={disabled}
          required={required && ready.length === 0}
          tabIndex={-1}
          aria-hidden
          className="sr-only"
          // A form points here when it is required. The button is what people can use.
          onFocus={() => browse.current?.focus()}
          onChange={(event) => {
            take(Array.from(event.target.files ?? []))
            // Lets the same file be picked again after it was removed.
            event.target.value = ""
          }}
        />
      </div>

      {rejected.length > 0 && (
        <div role="alert" data-slot="file-dropzone-rejected" className="flex items-start gap-2 rounded-md bg-[color-mix(in_srgb,var(--destructive)_8%,var(--card))] py-2 ps-3 pe-2">
          <div className="min-w-0 flex-1 py-1 text-ui">
            <p className="font-medium">{count(rejected.length)} not added</p>
            <ul className="mt-1 flex flex-col gap-0.5 text-caption text-ink-64">
              {rejected.slice(0, 3).map((item, i) => (
                <li key={i} className="flex min-w-0 gap-1">
                  <span title={item.file.name} className="min-w-0 truncate text-foreground">{item.file.name}</span>
                  <span className="shrink-0">{why(item)}</span>
                </li>
              ))}
              {rejected.length > 3 && <li>and {rejected.length - 3} more</li>}
            </ul>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={() => setRejected([])} className="text-ink-3 hover:text-foreground pointer-coarse:size-11">
            <XIcon aria-hidden />
          </Button>
        </div>
      )}

      {files.length > 0 && (
        <div data-slot="file-dropzone-files" className="flex flex-col">
          {many && (
            <div className="flex flex-col gap-2 pb-2">
              <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-2">
                <p className="min-w-0 flex-1 basis-48 text-ui tabular-nums">
                  <span className="font-medium">{count(files.length)}:</span>{" "}
                  <span className="text-muted-foreground">
                    {tally.flatMap(([n, word]) => (n ? [`${n} ${word}`] : [])).join(", ")}
                  </span>
                </p>
                <span className="flex gap-1">
                  {failed.length > 0 && onRetry && (
                    <Button type="button" variant="secondary" size="sm" onClick={() => onRetry(failed.map((file) => file.id))}>
                      <RotateCwIcon aria-hidden data-icon="inline-start" />
                      Retry {failed.length} failed
                    </Button>
                  )}
                  {active.length > 0 && onCancel && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => onCancel(active.map((file) => file.id))}>
                      Cancel the rest
                    </Button>
                  )}
                </span>
              </div>
              {active.length > 0 && <StepBar upload={uploaded / files.length} index={indexed / files.length} />}
            </div>
          )}
          <ul aria-label="Files" tabIndex={many && open ? 0 : undefined} className={cn("flex flex-col rounded-sm outline-none focus-visible:shadow-focus", many && open && "max-h-80 overflow-y-auto overscroll-contain pe-1")}>
            {shown.map((file) => (
              <FileRow key={file.id} file={file} onRetry={onRetry} onCancel={onCancel} onRemove={onRemove} />
            ))}
          </ul>
          {many && (
            <Button type="button" variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen(!open)} className="-ms-3 mt-1 self-start text-muted-foreground aria-expanded:bg-transparent aria-expanded:hover:bg-wash">
              {open ? "Show fewer" : `Show all ${files.length}`}
            </Button>
          )}
        </div>
      )}
      <span role="status" className="sr-only">
        {[added, news].filter(Boolean).join(". ")}
      </span>
      {name && ready.map((file) => <input key={file.id} type="hidden" name={name} value={file.id} disabled={disabled} />)}
    </div>
  )
}

export { FileDropzone }
export type { DropzoneFile, DropzoneStatus, FileDropzoneProps, RejectedFile, RejectReason }
