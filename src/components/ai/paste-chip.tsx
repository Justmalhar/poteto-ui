"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BracesIcon, CodeXmlIcon, GlobeIcon, LogsIcon, TableIcon, TextIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { typeInto } from "@/components/ai/composer-overlay"
import { Attachment, AttachmentAction, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon } from "@/components/ui/status-icon"
import { Textarea } from "@/components/ui/textarea"

type PastedText = { id: string; kind: "text"; text: string }

type PastedLink = {
  id: string
  kind: "link"
  url: string
  status: "loading" | "ready" | "failed"
  title?: string
  icon?: React.ReactNode
}

type PastedItem = PastedText | PastedLink

type PasteOptions = {
  items: PastedItem[]
  onItemsChange: (items: PastedItem[]) => void
  /** Pasted images and files, for Attachments. */
  onFiles?: (files: File[]) => void
  /** A link arrived, or its preview should be tried again. Fetch the title and update the item. Without it links stay text. */
  onLink?: (link: PastedLink) => void
  /** A paste folds into a chip from this many characters. */
  minLength?: number
  /** Or from this many lines. */
  minLines?: number
  /** Characters allowed in one paste. Sending waits until a longer one is cut or removed. */
  maxLength?: number
}

const POP = [0.24, 1.34, 0.38, 1] as const
const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const number = (value: number) => value.toLocaleString("en-US")
const linesOf = (text: string) => text.trimEnd().split("\n").length
const amount = (value: number, noun: string) => `${number(value)} ${noun}${value === 1 ? "" : "s"}`

// ponytail: guesses from the first lines. Swap in a real detector if the label ever drives behaviour.
function kindOf(text: string) {
  const head = text.trim().slice(0, 2000)
  const lines = head.split("\n").filter(Boolean)
  const cells = lines.slice(0, 4).map((line) => line.split(/[,\t]/).length)
  if (/^[[{]/.test(head) && /^\s*("|\{|\[|\})/m.test(head.slice(1))) return { label: "JSON", Icon: BracesIcon }
  if (lines.filter((line) => /^\[?\d{4}-\d\d-\d\d[T ]\d\d:|^\[?\d\d:\d\d:\d\d/.test(line)).length > lines.length / 2) return { label: "Log", Icon: LogsIcon }
  if (lines.length > 2 && cells[0] > 2 && cells.every((count) => count === cells[0])) return { label: "Table", Icon: TableIcon }
  if (lines.filter((line) => /[{};]\s*$|^\s*(import|export|def|function|const|return|class)\b/.test(line)).length > lines.length / 3) return { label: "Code", Icon: CodeXmlIcon }
  return { label: "Text", Icon: TextIcon }
}

const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).host.replace(/^www\./, "") : url)

const fieldOf = (element: Element) => element.closest("[data-slot=composer]")?.querySelector<HTMLTextAreaElement>("[data-slot=composer-input]")

/** Handlers to spread on the Composer. They turn a long paste, a link or an image into an item instead of draft text. */
function usePasteChips({ items, onItemsChange, onFiles, onLink, minLength = 800, minLines = 12, maxLength = Infinity }: PasteOptions) {
  const prefix = React.useId()
  const count = React.useRef(0)
  const plain = React.useRef(false)
  // The last paste, for as long as the draft has not changed since.
  const last = React.useRef<{ id: string; raw: string; draft: string } | null>(null)
  const blocked = items.some((item) => item.kind === "text" && item.text.length > maxLength)

  const refuse = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.querySelector<HTMLElement>("[data-slot=paste-chips] [data-over] [data-paste-open]")?.focus()
  }

  return {
    onPaste(event: React.ClipboardEvent<HTMLFormElement>) {
      const field = fieldOf(event.currentTarget)
      if (!field || event.target !== field || event.defaultPrevented) return
      const files = Array.from(event.clipboardData.files)
      const raw = event.clipboardData.getData("text/plain")
      // Office apps put a picture of the text beside the text. The text wins.
      if (files.length && !raw && onFiles) {
        event.preventDefault()
        return onFiles(files)
      }
      if (plain.current || !raw) return
      const text = raw.trim()
      const link = onLink && /^https?:\/\/\S+$/.test(text) && URL.canParse(text)
      if (!link && raw.length < minLength && linesOf(raw) < minLines) return
      event.preventDefault()
      const id = `${prefix}${count.current++}`
      const item: PastedItem = link ? { id, kind: "link", url: text, status: "loading" } : { id, kind: "text", text: raw }
      last.current = { id, raw, draft: field.value }
      onItemsChange([...items, item])
      if (item.kind === "link") onLink?.(item)
    },
    onKeyDownCapture(event: React.KeyboardEvent<HTMLFormElement>) {
      const field = fieldOf(event.currentTarget)
      if (event.target !== field || !field) return
      const command = event.metaKey || event.ctrlKey
      const key = event.key.toLowerCase()
      // Paste as plain text sends the same paste event, so the keys are the only sign of it.
      plain.current = command && event.shiftKey && key === "v"
      if (blocked && key === "enter" && !event.shiftKey && !event.nativeEvent.isComposing) return refuse(event)
      const undo = last.current
      if (key !== "z" || !command || event.shiftKey || !undo || undo.draft !== field.value || !items.some((item) => item.id === undo.id)) return
      event.preventDefault()
      last.current = null
      onItemsChange(items.filter((item) => item.id !== undo.id))
      typeInto(field, field.selectionStart, field.selectionEnd, undo.raw)
    },
    onSubmitCapture(event: React.FormEvent<HTMLFormElement>) {
      if (blocked) refuse(event)
    },
  }
}

type PasteChipProps = {
  item: PastedItem
  maxLength?: number
  onChange: (item: PastedItem) => void
  onRemove: () => void
  onLink?: (link: PastedLink) => void
}

function PasteChip({ item, maxLength = Infinity, onChange, onRemove, onLink }: PasteChipProps) {
  const [open, setOpen] = React.useState(false)
  const anchor = React.useRef<HTMLDivElement>(null)
  const raw = item.kind === "text" ? item.text : item.url
  const over = item.kind === "text" ? Math.max(0, item.text.length - maxLength) : 0
  const { label, Icon } = item.kind === "text" ? kindOf(item.text) : { label: "Link", Icon: GlobeIcon }
  const failed = item.kind === "link" && item.status === "failed"
  const loading = item.kind === "link" && item.status === "loading"
  const size = item.kind === "text" ? `${label}, ${linesOf(item.text) > 1 ? amount(linesOf(item.text), "line") : amount(item.text.length, "character")}` : ""
  const title = item.kind === "text" ? size : (item.title ?? hostOf(item.url))
  const detail = over ? `${number(over)} over the limit` : item.kind === "text" ? item.text.trim().split("\n")[0].slice(0, 80) : failed ? "No preview" : item.title ? hostOf(item.url) : "Link"

  const toDraft = () => {
    const field = anchor.current && fieldOf(anchor.current)
    setOpen(false)
    onRemove()
    if (field) typeInto(field, field.selectionStart, field.selectionEnd, raw)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Attachment ref={anchor} state={over ? "error" : "done"} data-over={over ? "" : undefined} className="h-[52px] w-full has-[:focus-visible]:shadow-focus! flex-nowrap gap-2.5 pr-2 has-data-[slot=attachment-content]:py-0 has-data-[slot=attachment-content]:pl-2">
        <AttachmentMedia className="size-9">
          {over || failed ? <StatusIcon aria-hidden status="warning" className={cn("size-4", over && "text-destructive")} /> : item.kind === "link" && item.icon ? item.icon : <Icon aria-hidden />}
        </AttachmentMedia>
        <AttachmentContent className="px-0">
          {loading ? (
            <>
              <Skeleton className="my-1 h-2.5 w-28" />
              <AttachmentDescription>{hostOf(item.url)}</AttachmentDescription>
            </>
          ) : (
            <>
              <AttachmentTitle>{title}</AttachmentTitle>
              <AttachmentDescription className="tabular-nums">{detail}</AttachmentDescription>
            </>
          )}
        </AttachmentContent>
        <PopoverTrigger render={<AttachmentTrigger data-paste-open aria-label={`${loading ? "Loading " : ""}${title}. ${detail}. Open`} />} />
        <AttachmentAction aria-label={`Remove ${title}`} onClick={onRemove} className="hit-area z-20 text-ink-3 hover:text-foreground">
          <XIcon aria-hidden />
        </AttachmentAction>
      </Attachment>
      <PopoverContent side="top" align="start" sideOffset={8} anchor={anchor} className="w-[26rem]">
        <PopoverHeader>
          <PopoverTitle className="truncate">{item.kind === "text" ? "Pasted text" : title}</PopoverTitle>
          <PopoverDescription className="wrap-anywhere tabular-nums">
            {over
              ? `${number(item.kind === "text" ? item.text.length : 0)} characters. The limit is ${number(maxLength)}, so ${number(over)} have to go.`
              : item.kind === "text"
                ? size
                : failed
                  ? `The page did not load a preview. ${item.url} still goes along.`
                  : item.url}
          </PopoverDescription>
        </PopoverHeader>
        {item.kind === "text" && (
          <Textarea
            aria-label="Pasted text"
            value={item.text}
            spellCheck={false}
            onChange={(event) => onChange({ ...item, text: event.target.value })}
            className="field-sizing-fixed h-52 max-h-[40svh] min-h-0 resize-none font-mono text-title wrap-anywhere md:text-caption"
          />
        )}
        <div className="flex flex-wrap justify-end gap-2">
          {!over && (
            <Button variant="ghost" size="sm" onClick={toDraft}>
              {item.kind === "text" ? "Move to draft" : "Use as text"}
            </Button>
          )}
          {/* One button for all three, so the focus stays on it when the text has been cut. */}
          <Button
            variant={over ? "default" : "secondary"}
            size="sm"
            onClick={() => {
              if (over && item.kind === "text") return onChange({ ...item, text: item.text.slice(0, maxLength) })
              setOpen(false)
              if (failed) onLink?.(item)
            }}
          >
            {over ? "Cut the end off" : failed && onLink ? "Try again" : "Done"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

type PasteChipsProps = Omit<React.ComponentProps<"ul">, "children"> & Pick<PasteOptions, "items" | "onItemsChange" | "onLink" | "maxLength">

/** The chips. Pass them to the Composer attachments slot. */
function PasteChips({ items, onItemsChange, onLink, maxLength, className, ...props }: PasteChipsProps) {
  const reduce = useReducedMotion()
  const newest = items.at(-1)
  const over = items.filter((item) => item.kind === "text" && item.text.length > (maxLength ?? Infinity)).length
  const said = over ? "A paste is too long to send. Open it to cut it." : newest ? `Pasted ${newest.kind === "text" ? amount(linesOf(newest.text), "line") : "a link"} beside the draft. Undo puts the text back.` : ""
  return (
    <>
      <span role="status" className="sr-only">
        {said}
      </span>
      <ul data-slot="paste-chips" aria-label="Pasted" className={cn("flex flex-wrap gap-2 px-1 pt-1 empty:hidden", className)} {...props}>
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout={reduce ? false : "position"}
              className="w-full min-w-0 @md:w-60"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.9, transition: { duration: 0.16 } }}
              transition={reduce ? { duration: 0.16 } : { duration: 0.26, ease: POP, layout: SNAPPY }}
            >
              <PasteChip
                item={item}
                maxLength={maxLength}
                onChange={(next) => onItemsChange(items.map((entry) => (entry.id === item.id ? next : entry)))}
                onRemove={() => onItemsChange(items.filter((entry) => entry.id !== item.id))}
                onLink={onLink}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  )
}

export { PasteChip, PasteChips, usePasteChips }
export type { PastedItem, PastedLink, PastedText, PasteOptions }
