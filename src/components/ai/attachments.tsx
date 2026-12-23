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

type AttachmentReason = "too-large" | "wrong-type" | "connection"

const REASONS: Record<AttachmentReason, string> = {
  "too-large": "Too large",
  "wrong-type": "Type not supported",
  connection: "Connection lost",
}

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
  /** Why it failed. Files that are too large or of the wrong type never offer Retry, because it cannot help. */
  reason?: AttachmentReason
  /** Replaces the words for the reason, such as "Over the 25 MB limit". */
  reasonText?: string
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
  onRetry,
}: {
  item: ComposerAttachment
  onRemove?: (id: string) => void
  onRetry?: (id: string) => void
}) {
  const root = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const uploading = item.progress !== undefined && !item.error
  const state = item.error ? "error" : uploading ? "uploading" : "done"
  const ring = (
    <AnimatePresence initial={false}>
      {uploading && (
        <motion.span
          key="ring"
          className={cn("grid shrink-0 place-items-center", item.src && "absolute inset-0")}
          exit={{ opacity: 0, scale: reduce ? 1 : 0.4 }}
          transition={{ duration: 0.22, ease: DRAIN }}
        >
          <span className={cn("grid place-items-center", item.src && "size-6 rounded-full glass")}>
            <UploadRing progress={item.progress ?? 1} />
          </span>
        </motion.span>
      )}
    </AnimatePresence>
  )

  const why = item.error ? (item.reasonText ?? (item.reason && REASONS[item.reason])) : undefined
  const retry = item.error && onRetry && item.reason !== "too-large" && item.reason !== "wrong-type"

  // A 56px picture has no room for a reason, so it opens into a file tile.
  if (item.src && !why && !retry) {
    return (
      <Attachment
        ref={root}
        tabIndex={onRetry ? -1 : undefined}
        state={state}
        className={cn("size-14 min-w-0 rounded-sm has-data-[slot=attachment-media]:p-0", onRetry && "outline-none")}
      >
        <AttachmentMedia variant="image" className="size-14 rounded-sm group-data-[state=uploading]/attachment:opacity-60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.src} alt={item.name} />
        </AttachmentMedia>
        {ring}
        {onRemove && <RemoveButton name={item.name} onClick={() => onRemove(item.id)} />}
      </Attachment>
    )
  }

  const ext = item.type ?? extension(item.name)
  const meta = [formatBytes(item.size), ext].filter(Boolean).join(" ")
  return (
    <Attachment
      ref={root}
      tabIndex={onRetry ? -1 : undefined}
      state={state}
      className={cn("h-[52px] w-56 max-w-full min-w-0 flex-nowrap gap-2.5 has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-0", onRetry && "outline-none", retry && "w-64")}
    >
      {item.src ? (
        <AttachmentMedia variant="image" className="size-9">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.src} alt="" />
        </AttachmentMedia>
      ) : (
        <AttachmentMedia className="size-9">
          <FileGlyph ext={ext} />
        </AttachmentMedia>
      )}
      <AttachmentContent className="px-0">
        <AttachmentTitle>{item.name}</AttachmentTitle>
        {why ? (
          <AttachmentDescription role="alert">
            <span className="sr-only">{item.name}: </span>
            {why}
          </AttachmentDescription>
        ) : (
          <AttachmentDescription>{item.error ? "Upload failed" : meta}</AttachmentDescription>
        )}
      </AttachmentContent>
      {retry && (
        <Button
          type="button"
          variant="secondary"
          size="xs"
          aria-label={`Retry ${item.name}`}
          onClick={() => {
            // The button leaves as the upload starts, so the tile keeps the place in the tab order.
            root.current?.focus({ preventScroll: true })
            onRetry(item.id)
          }}
        >
          Retry
        </Button>
      )}
      {ring}
      {onRemove && <RemoveButton name={item.name} onClick={() => onRemove(item.id)} />}
    </Attachment>
  )
}

function Attachments({
  items,
  onRemove,
  onRetry,
  className,
  ...props
}: React.ComponentProps<"ul"> & {
  items: ComposerAttachment[]
  onRemove?: (id: string) => void
  /** Shows Retry on failed files when trying again can help. */
  onRetry?: (id: string) => void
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
            <AttachmentTile item={item} onRemove={onRemove} onRetry={onRetry} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

export { Attachments, AttachmentTile, UploadRing, formatBytes }
export type { ComposerAttachment, AttachmentReason }
