"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  FileCodeIcon,
  FileIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  XIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"

type ComposerAttachment = {
  id: string
  name: string
  /** Bytes, or a preformatted label like "2.4 MB". */
  size?: number | string
  /** Short type label, like "PDF". Derived from the extension when absent. */
  type?: string
  /** Image preview URL. When present the tile renders as a 56px thumbnail. */
  src?: string
  /** 0 to 1 while uploading. Undefined once done. */
  progress?: number
  error?: boolean
}

const POP = [0.24, 1.34, 0.38, 1] as const
const DRAIN = [0.55, 0, 0.75, 0.4] as const

function formatBytes(size?: number | string) {
  if (size === undefined || typeof size === "string") return size
  if (size < 1024) return `${size} B`
  if (size < 1024 ** 2) return `${Math.round(size / 1024)} KB`
  return `${(size / 1024 ** 2).toFixed(1)} MB`
}

function extension(name: string) {
  const dot = name.lastIndexOf(".")
  return dot > 0 ? name.slice(dot + 1).toUpperCase() : "FILE"
}

function FileGlyph({ ext }: { ext: string }) {
  if (["CSV", "XLSX", "XLS", "NUMBERS"].includes(ext)) return <FileSpreadsheetIcon aria-hidden />
  if (["TS", "TSX", "JS", "PY", "JSON", "RS", "GO", "SWIFT"].includes(ext)) return <FileCodeIcon aria-hidden />
  if (["PDF", "MD", "TXT", "DOC", "DOCX"].includes(ext)) return <FileTextIcon aria-hidden />
  return <FileIcon aria-hidden />
}

function UploadRing({ progress, className }: { progress: number; className?: string }) {
  const r = 6
  const c = 2 * Math.PI * r
  return (
    <svg
      viewBox="0 0 16 16"
      className={cn("size-4 -rotate-90", className)}
      role="progressbar"
      aria-label="Uploading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      <circle cx="8" cy="8" r={r} fill="none" strokeWidth="2" className="stroke-track" />
      <circle
        cx="8"
        cy="8"
        r={r}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(Math.max(progress, 0), 1))}
        className="stroke-foreground transition-[stroke-dashoffset] duration-[260ms] ease-out-soft motion-reduce:transition-none"
      />
    </svg>
  )
}

function RemoveButton({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={`Remove ${name}`}
      onClick={onClick}
      className="hit-area absolute -top-1.5 -right-1.5 z-20 size-5 glass text-foreground shadow-ring opacity-0 transition-[opacity,scale] group-hover/attachment:opacity-100 group-focus-within/attachment:opacity-100 hover:bg-[color-mix(in_srgb,var(--card)_92%,transparent)] pointer-coarse:opacity-100 [&_svg:not([class*='size-'])]:size-3"
    >
      <XIcon aria-hidden />
    </Button>
  )
}

function AttachmentTile({
  item,
  onRemove,
}: {
  item: ComposerAttachment
  onRemove?: (id: string) => void
}) {
  const uploading = item.progress !== undefined
  const state = item.error ? "error" : uploading ? "uploading" : "done"
  const ring = (
    <AnimatePresence initial={false}>
      {uploading && (
        <motion.span
          key="ring"
          className="grid place-items-center"
          exit={{ opacity: 0, scale: 0.4 }}
          transition={{ duration: 0.22, ease: DRAIN }}
        >
          <UploadRing progress={item.progress ?? 0} />
        </motion.span>
      )}
    </AnimatePresence>
  )

  if (item.src) {
    return (
      <Attachment state={state} className="size-14 min-w-0 has-data-[slot=attachment-media]:p-0">
        <AttachmentMedia variant="image" className="size-14 rounded-sm group-data-[state=uploading]/attachment:opacity-60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.src} alt={item.name} />
        </AttachmentMedia>
        {uploading && (
          <span className="absolute inset-0 grid place-items-center rounded-sm">
            <span className="grid size-6 place-items-center rounded-full glass">{ring}</span>
          </span>
        )}
        {onRemove && <RemoveButton name={item.name} onClick={() => onRemove(item.id)} />}
      </Attachment>
    )
  }

  const ext = item.type ?? extension(item.name)
  const meta = [formatBytes(item.size), ext].filter(Boolean).join(" ")
  return (
    <Attachment state={state} className="h-[52px] w-56 max-w-full min-w-0 flex-nowrap gap-2.5 has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-0">
      <AttachmentMedia className="size-9">
        <FileGlyph ext={ext} />
      </AttachmentMedia>
      <AttachmentContent className="px-0">
        <AttachmentTitle>{item.name}</AttachmentTitle>
        <AttachmentDescription>{item.error ? "Upload failed" : meta}</AttachmentDescription>
      </AttachmentContent>
      <span className="shrink-0">{ring}</span>
      {onRemove && <RemoveButton name={item.name} onClick={() => onRemove(item.id)} />}
    </Attachment>
  )
}

function Attachments({
  items,
  onRemove,
  className,
  ...props
}: React.ComponentProps<"ul"> & {
  items: ComposerAttachment[]
  onRemove?: (id: string) => void
}) {
  const reduce = useReducedMotion()
  return (
    <ul
      data-slot="attachments"
      aria-label="Attachments"
      className={cn("flex flex-wrap items-end gap-2 empty:hidden", className)}
      {...props}
    >
      <AnimatePresence initial={false}>
        {items.map((item, index) => (
          <motion.li
            key={item.id}
            layout={!reduce}
            className="relative min-w-0"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: reduce
                ? { duration: 0.16 }
                : { duration: 0.26, ease: POP, delay: index * 0.06, layout: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } },
            }}
            exit={reduce ? { opacity: 0, transition: { duration: 0.16 } } : { opacity: 0, scale: 0.9, transition: { duration: 0.22, ease: DRAIN } }}
          >
            <AttachmentTile item={item} onRemove={onRemove} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

export { Attachments, AttachmentTile, UploadRing, formatBytes }
export type { ComposerAttachment }
