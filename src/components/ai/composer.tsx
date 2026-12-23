"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowUpIcon, ClockArrowUpIcon, GaugeIcon, MicIcon, PaperclipIcon, WifiOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

export const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const LINE = 20
const PAD_Y = 16

function acceptedFiles(files: FileList, accept?: string) {
  const types = accept?.toLowerCase().split(",").map((type) => type.trim()).filter(Boolean)
  return Array.from(files).filter((file) => {
    if (!types?.length) return true
    const name = file.name.toLowerCase()
    const mime = file.type.toLowerCase()
    return types.some((type) => {
      if (type.startsWith(".")) return name.endsWith(type)
      if (type.endsWith("/*")) return mime.startsWith(type.slice(0, -1))
      return mime === type
    })
  })
}

// Finder and Explorer put the names of copied files beside the files. Office apps put the copied text beside a picture of it.
function onlyFiles(data: DataTransfer) {
  const text = data.getData("text/plain").normalize().trim()
  const names = Array.from(data.files, (file) => file.name.normalize())
  return names.length > 0 && (!text || text.split(/\r?\n/).every((line) => names.some((name) => line.endsWith(name))))
}

type ComposerStatus = "idle" | "streaming" | "reconnecting" | "paused"

type ComposerProps = Omit<React.ComponentProps<"form">, "onSubmit" | "children"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (value: string) => void
  onStop?: () => void
  onEditLast?: () => void
  onFiles?: (files: File[]) => void
  onMic?: () => void
  /** While reconnecting, onSubmit still fires: hold the message until you are back. While paused nothing sends and the draft stays. */
  status?: ComposerStatus
  /** One line above the draft that says what happens on send. Pass null when there is nothing to say, so the next one is read out. */
  notice?: React.ReactNode
  /** A small button beside the notice, such as Upgrade. */
  noticeAction?: React.ReactNode
  /** Lets people send while a reply streams, for a message queue. The circle then stops only when the field is empty. */
  queueing?: boolean
  /** Whether there is something to send. By default the text decides. Pass true while attachments or quotes can go alone. */
  canSubmit?: boolean
  placeholder?: string
  disabled?: boolean
  stacked?: boolean
  maxRows?: number
  accept?: string
  attachments?: React.ReactNode
  model?: React.ReactNode
  tools?: React.ReactNode
  stroke?: boolean
  autoFocus?: boolean
}

function Composer({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  onEditLast,
  onFiles,
  onMic,
  status = "idle",
  notice,
  noticeAction,
  queueing = false,
  canSubmit,
  placeholder = "Ask anything",
  disabled = false,
  stacked: stackedProp,
  maxRows = 8,
  accept,
  attachments,
  model,
  tools,
  stroke = true,
  autoFocus,
  className,
  onDragOver,
  onDragLeave,
  onDrop,
  onPaste,
  ...props
}: ComposerProps) {
  const stacked = stackedProp ?? Boolean(model)
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const [dragging, setDragging] = React.useState(false)
  const [multiline, setMultiline] = React.useState(false)
  const rowRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const mirrorRef = React.useRef<HTMLDivElement>(null)
  const probeRef = React.useRef<HTMLSpanElement>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const noticeId = React.useId()
  const streaming = status === "streaming"
  const waiting = status === "reconnecting"
  const paused = status === "paused"
  const canSend = (canSubmit ?? value.trim().length > 0) && !disabled && !paused && (!streaming || queueing)

  const setValue = (next: string) => {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
  }

  // Height comes from a hidden mirror so the textarea can transition between two real pixel values.
  // Text (or the placeholder) that no longer fits beside the controls moves to a row of its own above them.
  // The test measures against the inline width whichever layout is showing, so the layouts cannot flip back and forth.
  React.useLayoutEffect(() => {
    const row = rowRef.current
    const textarea = textareaRef.current
    const mirror = mirrorRef.current
    const probe = probeRef.current
    if (!row || !textarea || !mirror || !probe) return
    const fit = () => {
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0
      const controls = Array.from(row.children).filter(
        (el): el is HTMLElement => el instanceof HTMLElement && el !== textarea.parentElement && el.offsetWidth > 0
      )
      const inline = row.clientWidth - controls.reduce((sum, el) => sum + el.offsetWidth + gap, 0)
      setMultiline(value.includes("\n") || probe.offsetWidth > inline)
      const max = LINE * maxRows + PAD_Y
      const height = Math.min(Math.max(mirror.scrollHeight, LINE + PAD_Y), max)
      textarea.style.height = `${height}px`
      textarea.style.overflowY = mirror.scrollHeight > max ? "auto" : "hidden"
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(row)
    observer.observe(probe)
    for (const child of Array.from(row.children)) {
      if (child !== textarea.parentElement) observer.observe(child)
    }
    return () => observer.disconnect()
  }, [value, placeholder, maxRows, multiline, onFiles, onMic, model, tools])

  const send = () => {
    if (!canSend) return
    onSubmit?.(value)
    setValue("")
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (disabled || event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return
    const modified = event.shiftKey || event.altKey || event.ctrlKey || event.metaKey
    if (event.key === "Enter" && !modified) {
      event.preventDefault()
      send()
    } else if (event.key === "Escape" && streaming) {
      event.preventDefault()
      onStop?.()
    } else if (event.key === "ArrowUp" && !streaming && value === "" && onEditLast && !modified) {
      event.preventDefault()
      onEditLast()
    }
  }

  const addFiles = (files: FileList) => {
    if (disabled || !onFiles) return
    const accepted = acceptedFiles(files, accept)
    if (accepted.length) onFiles(accepted)
  }

  return (
    <form
      data-slot="composer"
      data-status={status}
      data-drag={(!disabled && dragging) || undefined}
      className={cn(
        "@container flex w-full flex-col gap-2 rounded-xl bg-card p-2 transition-[background-color,box-shadow] duration-[160ms] ease-out-soft motion-reduce:transition-none",
        stroke && "shadow-ring",
        "has-[textarea:focus-visible]:shadow-focus",
        !stacked && "[&>[data-slot=attachments]]:px-1 [&>[data-slot=attachments]]:pt-1",
        stacked && "rounded-lg",
        "data-drag:bg-wash data-drag:shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--foreground)_28%,transparent)]",
        disabled && "opacity-50 [&_button:disabled]:opacity-100",
        className
      )}
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      onDragOver={(event) => {
        onDragOver?.(event)
        if (!onFiles || event.defaultPrevented || !event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        event.dataTransfer.dropEffect = disabled ? "none" : "copy"
        setDragging(!disabled)
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event)
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false)
      }}
      onDrop={(event) => {
        onDrop?.(event)
        setDragging(false)
        if (!onFiles || event.defaultPrevented || !event.dataTransfer.files.length) return
        event.preventDefault()
        addFiles(event.dataTransfer.files)
      }}
      onPaste={(event) => {
        onPaste?.(event)
        if (!onFiles || disabled || event.defaultPrevented || !onlyFiles(event.clipboardData)) return
        event.preventDefault()
        addFiles(event.clipboardData.files)
      }}
      {...props}
    >
      {notice !== undefined && (
        <div data-slot="composer-notice" className={cn(notice ? "flex min-h-7 items-center gap-2 pt-0.5 pr-0.5 pl-2.5 text-ui font-medium text-ink-64" : "sr-only")}>
          {notice && waiting && <WifiOffIcon aria-hidden className="size-4 shrink-0 text-ink-3" />}
          {notice && paused && <GaugeIcon aria-hidden className="size-4 shrink-0 text-ink-3" />}
          <p id={noticeId} role="status" className="min-w-0 flex-1">
            {notice}
          </p>
          {notice && noticeAction}
        </div>
      )}
      {attachments}
      <div
        ref={rowRef}
        data-multiline={stacked || multiline || undefined}
        className={cn("group/row flex items-end gap-x-2.5 data-multiline:flex-wrap", stacked ? "items-center gap-x-1 gap-y-4" : "gap-y-1")}
      >
        <div className="relative min-w-0 flex-1 group-data-multiline/row:order-first group-data-multiline/row:basis-full">
          <span aria-hidden className="pointer-events-none invisible absolute inset-0 overflow-clip">
            <span ref={probeRef} className="block w-max px-1.5 text-title whitespace-pre">
              {value || placeholder}
            </span>
          </span>
          <div
            ref={mirrorRef}
            aria-hidden
            className="pointer-events-none invisible absolute inset-x-0 top-0 px-1.5 py-2 text-title break-words whitespace-pre-wrap"
          >
            {value}{"\u200b"}
          </div>
          <textarea
            ref={textareaRef}
            data-slot="composer-input"
            rows={1}
            value={value}
            autoFocus={autoFocus}
            disabled={disabled}
            placeholder={placeholder}
            aria-label="Message"
            aria-describedby={notice ? noticeId : undefined}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            className={cn(
              "block h-9 w-full resize-none scroll-fade-y rounded-sm bg-transparent px-1.5 py-2 text-title text-foreground outline-none placeholder:text-muted-foreground",
              "transition-[height] duration-[220ms] ease-fold motion-reduce:transition-none"
            )}
          />
        </div>
        {onFiles && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Add files"
              disabled={disabled}
              onClick={() => fileRef.current?.click()}
              className={cn("text-ink-3 hover:text-foreground", stacked ? "size-8" : "order-first group-data-multiline/row:order-none")}
            >
              <PaperclipIcon aria-hidden className="size-4" />
            </Button>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept={accept}
              disabled={disabled}
              hidden
              onChange={(event) => {
                if (event.target.files) addFiles(event.target.files)
                event.target.value = ""
              }}
            />
          </>
        )}
        {(model || tools || onMic) && (
          <div inert={disabled} className={cn("flex items-center gap-1.5", stacked ? "min-w-0 flex-1" : "shrink-0 group-data-multiline/row:ms-auto")}>
            {tools}
            {model}
            {onMic && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Dictate"
                disabled={disabled}
                onClick={onMic}
                className="text-ink-3 hover:text-foreground [&_svg:not([class*='size-'])]:size-[18px]"
              >
                <MicIcon aria-hidden />
              </Button>
            )}
          </div>
        )}
        <ComposerAction
          state={canSend ? "send" : streaming ? "stop" : "empty"}
          disabled={disabled}
          waiting={waiting}
          onStop={() => {
            textareaRef.current?.focus()
            onStop?.()
          }}
          className={cn(
            !model && !tools && !onMic && "group-data-multiline/row:ms-auto",
            stacked && "size-8 data-[state=empty]:bg-primary data-[state=empty]:text-primary-foreground",
            stacked && paused && "data-[state=empty]:bg-wash data-[state=empty]:text-ink-52"
          )}
        />
      </div>
    </form>
  )
}

type ComposerActionState = "empty" | "send" | "stop"

function ComposerAction({
  state,
  onStop,
  className,
  disabled,
  waiting = false,
}: {
  state: ComposerActionState
  /** What is sent now waits for the connection. */
  waiting?: boolean
  onStop?: () => void
  className?: string
  disabled?: boolean
}) {
  const reduce = useReducedMotion()
  const stop = state === "stop"
  return (
    <Button
      type={stop ? "button" : "submit"}
      size="icon"
      data-slot="composer-action"
      data-state={state}
      aria-label={stop ? "Stop generating" : waiting ? "Send when back online" : "Send message"}
      disabled={disabled || state === "empty"}
      onClick={stop ? onStop : undefined}
      className={cn(
        "relative shrink-0 overflow-hidden disabled:opacity-100",
        "data-[state=empty]:bg-wash data-[state=empty]:text-ink-52",
        "focus-visible:shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--pt-signal)] data-[state=empty]:focus-visible:shadow-focus",
        className
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {stop ? (
          <motion.span
            key="stop"
            aria-hidden
            className="block size-3 rounded-dot bg-current"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            transition={reduce ? { duration: 0.16 } : snappy}
          />
        ) : (
          <motion.span
            key="send"
            aria-hidden
            className="grid place-items-center"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
            transition={reduce ? { duration: 0.16 } : snappy}
          >
            {waiting ? <ClockArrowUpIcon className="size-[18px]" /> : <ArrowUpIcon className="size-[18px]" />}
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  )
}

export { Composer, ComposerAction }
export type { ComposerProps, ComposerStatus, ComposerActionState }
