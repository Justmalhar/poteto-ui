"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowUpIcon, MicIcon, PlusIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

export const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const LINE = 20
const PAD_Y = 16

type ComposerStatus = "idle" | "streaming"

type ComposerProps = Omit<React.ComponentProps<"form">, "onSubmit" | "children"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit?: (value: string) => void
  onStop?: () => void
  onEditLast?: () => void
  onFiles?: (files: File[]) => void
  onMic?: () => void
  status?: ComposerStatus
  placeholder?: string
  disabled?: boolean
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
  placeholder = "Ask anything",
  disabled = false,
  maxRows = 8,
  accept,
  attachments,
  model,
  tools,
  stroke = true,
  autoFocus,
  className,
  ...props
}: ComposerProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const [dragging, setDragging] = React.useState(false)
  const [multiline, setMultiline] = React.useState(false)
  const rowRef = React.useRef<HTMLDivElement>(null)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const mirrorRef = React.useRef<HTMLDivElement>(null)
  const probeRef = React.useRef<HTMLSpanElement>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const streaming = status === "streaming"
  const canSend = value.trim().length > 0 && !disabled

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
    let width = -1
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
    const observer = new ResizeObserver(() => {
      if (row.clientWidth === width) return
      width = row.clientWidth
      fit()
    })
    observer.observe(row)
    return () => observer.disconnect()
  }, [value, placeholder, maxRows, multiline])

  const send = () => {
    if (streaming || !canSend) return
    onSubmit?.(value)
    setValue("")
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      send()
    } else if (event.key === "Escape" && streaming) {
      event.preventDefault()
      onStop?.()
    } else if (event.key === "ArrowUp" && value === "" && onEditLast) {
      event.preventDefault()
      onEditLast()
    }
  }

  const dropProps = onFiles
    ? {
        onDragOver: (event: React.DragEvent) => {
          event.preventDefault()
          setDragging(true)
        },
        onDragLeave: (event: React.DragEvent) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false)
        },
        onDrop: (event: React.DragEvent) => {
          event.preventDefault()
          setDragging(false)
          if (event.dataTransfer.files.length) onFiles(Array.from(event.dataTransfer.files))
        },
      }
    : {}

  return (
    <form
      data-slot="composer"
      data-status={status}
      data-drag={dragging || undefined}
      className={cn(
        "@container flex w-full flex-col gap-2 rounded-xl bg-card p-2 transition-[background-color,box-shadow] duration-[160ms] ease-out-soft",
        stroke && "shadow-ring",
        "data-drag:bg-wash data-drag:shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--foreground)_28%,transparent)]",
        disabled && "opacity-50 [&_button:disabled]:opacity-100",
        className
      )}
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      {...dropProps}
      {...props}
    >
      {attachments}
      <div
        ref={rowRef}
        data-multiline={multiline || undefined}
        className="group/row flex items-end gap-x-2.5 gap-y-1 data-multiline:flex-wrap"
      >
        {onFiles && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Add files"
              disabled={disabled}
              onClick={() => fileRef.current?.click()}
              className="text-ink-3 hover:text-foreground [&_svg:not([class*='size-'])]:size-[18px]"
            >
              <PlusIcon aria-hidden />
            </Button>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept={accept}
              hidden
              onChange={(event) => {
                if (event.target.files?.length) onFiles(Array.from(event.target.files))
                event.target.value = ""
              }}
            />
          </>
        )}
        <div className="relative min-w-0 flex-1 group-data-multiline/row:order-first group-data-multiline/row:basis-full">
          <span
            ref={probeRef}
            aria-hidden
            className="pointer-events-none invisible absolute top-0 left-0 w-max px-1.5 text-title whitespace-pre"
          >
            {value || placeholder}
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
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            className={cn(
              "block h-9 w-full resize-none bg-transparent px-1.5 py-2 text-title text-foreground outline-none placeholder:text-muted-foreground",
              "transition-[height] duration-[220ms] ease-fold motion-reduce:transition-none"
            )}
          />
        </div>
        {(model || tools || onMic) && (
          <div className="flex shrink-0 items-center gap-1.5 group-data-multiline/row:ms-auto">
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
          state={streaming ? "stop" : canSend ? "send" : "empty"}
          onStop={onStop}
          className={model || tools || onMic ? undefined : "group-data-multiline/row:ms-auto"}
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
}: {
  state: ComposerActionState
  onStop?: () => void
  className?: string
}) {
  const reduce = useReducedMotion()
  const stop = state === "stop"
  return (
    <Button
      type={stop ? "button" : "submit"}
      size="icon"
      data-slot="composer-action"
      data-state={state}
      aria-label={stop ? "Stop generating" : "Send message"}
      disabled={state === "empty"}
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
            <ArrowUpIcon className="size-[18px]" />
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  )
}

export { Composer, ComposerAction }
export type { ComposerProps, ComposerStatus, ComposerActionState }
